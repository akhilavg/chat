import React, { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { ChatContext } from "../context/ChatContext";
import {
  arrayUnion,
  doc,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { v4 as uuid } from "uuid";
import {
  SendHorizontal,
  Paperclip,
  Image as ImageIcon,
  FileText,
  Mic,
  Smile,
} from "lucide-react";
import Picker from "@emoji-mart/react";
import emojiData from "@emoji-mart/data";

const MAX_FILE_SIZE = 500 * 1024;
const iconColor = "#4399FF";

const Input = () => {
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState("");
  const [fileType, setFileType] = useState("");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioPreview, setAudioPreview] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const { currentUser } = useContext(AuthContext);
  const { data } = useContext(ChatContext);

  const resetInput = () => {
    setText("");
    setFile(null);
    setFilePreview("");
    setFileType("");
    setFileName("");
    setAudioBlob(null);
    setAudioPreview(null);
  };

  const handleEmojiSelect = (emoji) => {
    setText((prev) => prev + emoji.native);
  };

  const handleFileChange = (e, type) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (selectedFile.size > MAX_FILE_SIZE) {
      alert("File is too large! Max size is 500KB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      if (base64.length > 1_000_000) {
        alert("File is too large after conversion!");
        return;
      }

      setFile(base64);
      setFileName(selectedFile.name);
      setFilePreview(type === "image" ? base64 : "PDF attached");
      setFileType(type);
      setAudioBlob(null);
      setAudioPreview(null);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleSend = async () => {
    if (!text.trim() && !file && !audioBlob) {
      alert("Enter a message, attach a file, or record audio.");
      return;
    }

    setLoading(true);
    try {
      let fileData = null;

      if (fileType === "audio" && audioBlob) {
        const reader = new FileReader();
        reader.onloadend = async () => {
          fileData = reader.result;
          const newMessage = {
            id: uuid(),
            text: text.trim() || "",
            senderId: currentUser.uid,
            date: Timestamp.now(),
            file: { data: fileData, type: "audio", name: "voiceMessage.webm" },
          };

          await updateDoc(doc(db, "chats", data.chatId), {
            messages: arrayUnion(newMessage),
          });

          const chatUpdate = {
            [data.chatId + ".lastMessage"]: { text: "[Voice message]" },
            [data.chatId + ".date"]: serverTimestamp(),
          };
          await updateDoc(doc(db, "userChats", currentUser.uid), chatUpdate);
          await updateDoc(doc(db, "userChats", data.user.uid), chatUpdate);
          resetInput();
          setLoading(false);
        };
        reader.readAsDataURL(audioBlob);
        return;
      }

      const newMessage = {
        id: uuid(),
        text: text.trim() || "",
        senderId: currentUser.uid,
        date: Timestamp.now(),
        file: file ? { data: file, type: fileType, name: fileName } : null,
      };

      await updateDoc(doc(db, "chats", data.chatId), {
        messages: arrayUnion(newMessage),
      });

      const lastMessageText = text.trim() || "[Attachment]";
      const chatUpdate = {
        [data.chatId + ".lastMessage"]: { text: lastMessageText },
        [data.chatId + ".date"]: serverTimestamp(),
      };

      await updateDoc(doc(db, "userChats", currentUser.uid), chatUpdate);
      await updateDoc(doc(db, "userChats", data.user.uid), chatUpdate);

      resetInput();
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecord = async () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setAudioBlob(blob);
        setFile(null);
        setFilePreview("");
        setFileType("audio");
        const audioURL = URL.createObjectURL(blob);
        setAudioPreview(audioURL);
      };

      recorder.start();
      setMediaRecorder(recorder);
    } catch (err) {
      alert("Microphone access denied.");
      console.error(err);
    }
  };

  return (
    <div style={{ padding: "10px" }}>
      {/* Emoji Picker */}
      {showEmojiPicker && (
        <div style={{ position: "absolute", bottom: "60px", right: "60px", zIndex: 2 }}>
          <Picker data={emojiData} onEmojiSelect={handleEmojiSelect} theme="light" />
        </div>
      )}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          border: "1px solid #ccc",
          borderRadius: "20px",
          padding: "8px 12px",
          backgroundColor: "#fff",
        }}
      >
        <button
          onClick={handleRecord}
          disabled={loading}
          style={{ background: "none", border: "none", cursor: "pointer", marginRight: "10px" }}
        >
          <Mic size={20} color={iconColor} />
        </button>

        <input
          type="text"
          placeholder="Type something..."
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          value={text}
          disabled={loading}
          style={{
            flex: 1,
            border: "none",
            outline: "none",
            fontSize: "14px",
            backgroundColor: "transparent",
          }}
        />

        <input type="file" id="imageFile" style={{ display: "none" }} accept="image/*" onChange={(e) => handleFileChange(e, "image")} />
        <label htmlFor="imageFile" style={{ cursor: "pointer", marginRight: "10px" }}>
          <ImageIcon size={20} color={iconColor} />
        </label>

        <input type="file" id="pdfFile" style={{ display: "none" }} accept="application/pdf" onChange={(e) => handleFileChange(e, "pdf")} />
        <label htmlFor="pdfFile" style={{ cursor: "pointer", marginRight: "10px" }}>
          <Paperclip size={20} color={iconColor} />
        </label>

        <button
          onClick={() => setShowEmojiPicker((prev) => !prev)}
          style={{ background: "none", border: "none", cursor: "pointer", marginRight: "10px" }}
        >
          <Smile size={20} color={iconColor} />
        </button>

        <button onClick={handleSend} disabled={loading} style={{ background: "none", border: "none", cursor: "pointer" }}>
          <SendHorizontal size={20} color={iconColor} />
        </button>
      </div>

      {(filePreview || audioPreview) && (
        <div style={{ marginTop: "10px" }}>
          {filePreview && fileType === "image" && (
            <img src={filePreview} alt="Preview" style={{ width: "100px", height: "100px", borderRadius: "8px", objectFit: "cover" }} />
          )}
          {filePreview && fileType === "pdf" && (
            <div style={{ display: "flex", alignItems: "center", backgroundColor: "#f1f1f1", borderRadius: "8px", padding: "8px", maxWidth: "300px" }}>
              <FileText size={20} color={iconColor} />
              <div style={{ marginLeft: "10px", flex: 1 }}>
                <div style={{ fontSize: "14px", fontWeight: 500 }}>
                  {fileName.length > 30 ? fileName.slice(0, 30) + "..." : fileName}
                </div>
                <a href={file} target="_blank" rel="noopener noreferrer" style={{ fontSize: "12px", color: iconColor }}>
                  Open PDF
                </a>
              </div>
            </div>
          )}
          {audioPreview && (
            <audio controls style={{ marginTop: "8px", width: "100%" }}>
              <source src={audioPreview} type="audio/webm" />
              Your browser does not support the audio element.
            </audio>
          )}
        </div>
      )}
    </div>
  );
};

export default Input;
