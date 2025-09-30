import React, { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { ChatContext } from "../context/ChatContext";
import { format } from "date-fns";
import { convertShortcodesToEmoji } from "../utils/emojiMap";

const Message = ({ message, onDeleteForMe, onDeleteForEveryone }) => {
  const { currentUser } = useContext(AuthContext);
  const { data } = useContext(ChatContext);
  const ref = useRef();
  const [showOptions, setShowOptions] = useState(false);
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const isOwner = message.senderId === currentUser.uid;

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
  }, [message]);

  const formattedTime = message?.date?.toDate
    ? format(message.date.toDate(), "hh:mm a")
    : "";

  const handleToggleOptions = () => setShowOptions((prev) => !prev);

  const handleDeleteForMe = (e) => {
    e.stopPropagation();
    if (window.confirm("Delete this message for you?")) {
      onDeleteForMe();
      setShowOptions(false);
    }
  };

  const handleDeleteForEveryone = (e) => {
    e.stopPropagation();
    if (window.confirm("Delete this message for everyone?")) {
      onDeleteForEveryone();
      setShowOptions(false);
    }
  };

  const handleAudioTimeUpdate = (e) => setAudioTime(e.target.currentTime);
  const handleAudioLoadedData = (e) => setAudioDuration(e.target.duration);

  const formatAudioTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  
  return (
    <div
      ref={ref}
      className={`message-wrapper ${isOwner ? "owner" : ""}`}
      style={{
        display: "flex",
        flexDirection: isOwner ? "row-reverse" : "row",
        alignItems: "flex-start",
        position: "relative",
        padding: "8px 0",
      }}
    >
      <div
        className={`message ${isOwner ? "owner" : ""}`}
        style={{
          padding: "4px 0",
          maxWidth: "75%",
          position: "relative",
          cursor: "pointer",
          borderRadius: "12px",
          color: "#000",
        }}
        onClick={handleToggleOptions}
      >
        <div
          className="messageContent"
          style={{ position: "relative", paddingBottom: "18px" }}
        >
          {message.text && (
            <p
              style={{ marginBottom: "10px" }}
              dangerouslySetInnerHTML={{
                __html: convertShortcodesToEmoji(message.text),
              }}
            />
          )}

          {message.file?.type === "image" && (
            <img
              src={message.file.data}
              alt="Sent"
              style={{
                maxWidth: "250px",
                borderRadius: "8px",
                marginBottom: "10px",
                cursor: "pointer",
              }}
              onClick={(e) => {
                e.stopPropagation();
                window.open(message.file.data, "_blank");
              }}
            />
          )}

          {message.file?.type === "pdf" && (
            <div style={{ marginBottom: "10px" }}>
              <a
                href={message.file.data}
                target="_blank"
                rel="noopener noreferrer"
                download={message.file.name || "attachment.pdf"}
                onClick={(e) => e.stopPropagation()}
                style={{
                  color: "#007bff",
                  textDecoration: "underline",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontWeight: "bold",
                }}
              >
                {message.file.name || "View PDF"}
              </a>
            </div>
          )}

          {message.file?.type === "audio" && (
            <div style={{ marginBottom: "10px" }}>
              <audio
                controls
                style={{ maxWidth: "100%" }}
                onTimeUpdate={handleAudioTimeUpdate}
                onLoadedData={handleAudioLoadedData}
                preload="auto"
              >
                <source src={message.file.data} type="audio/webm" />
                Your browser does not support the audio element.
              </audio>
              {audioDuration && audioDuration !== Infinity && (
                <span
                  style={{ fontSize: "12px", color: "#000", marginTop: "5px" }}
                >
                  {formatAudioTime(audioTime)} / {formatAudioTime(audioDuration)}
                </span>
              )}
            </div>
          )}

          <span
            className="timestamp"
            style={{
              position: "absolute",
              bottom: "0px",
              right: "10px",
              fontSize: "11px",
              color: "#777",
            }}
          >
            {formattedTime}
          </span>
        </div>

        {showOptions && (
          <div
            style={{
              position: "absolute",
              top: "-5px",
              right: isOwner ? "100%" : "auto",
              left: isOwner ? "auto" : "100%",
              background: "#fff",
              border: "1px solid #ccc",
              borderRadius: "6px",
              padding: "5px 10px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
              zIndex: 10,
              minWidth: "140px",
            }}
          >
            <button
              onClick={handleDeleteForMe}
              style={{
                background: "none",
                border: "none",
                padding: "6px 0",
                textAlign: "left",
                width: "100%",
                cursor: "pointer",
              }}
            >
              Delete for me
            </button>

            {isOwner && (
              <button
                onClick={handleDeleteForEveryone}
                style={{
                  background: "none",
                  border: "none",
                  padding: "6px 0",
                  textAlign: "left",
                  width: "100%",
                  color: "red",
                  cursor: "pointer",
                }}
              >
                Delete for everyone
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Message;
