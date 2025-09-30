import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import React, { useContext, useEffect, useState } from "react";
import { ChatContext } from "../context/ChatContext";
import { AuthContext } from "../context/AuthContext";
import { db } from "../firebase";
import Message from "./Message";


const getDateCategory = (timestamp) => {
  const now = new Date();
  const messageDate = new Date(timestamp * 1000);
  const diff = now - messageDate;
  const day = 24 * 60 * 60 * 1000;

  if (diff < day) return "Today";
  else if (diff < 2 * day) return "Yesterday";
  else return "Older";
};

const Messages = () => {
  const [messages, setMessages] = useState([]);
  const [groupedMessages, setGroupedMessages] = useState([]);
  const { data } = useContext(ChatContext);
  const { currentUser } = useContext(AuthContext);

  useEffect(() => {
    if (!data.chatId) return;

    const unSub = onSnapshot(doc(db, "chats", data.chatId), (docSnap) => {
      if (docSnap.exists()) {
        const fetchedMessages = docSnap.data().messages || [];

        const visibleMessages = [...fetchedMessages]
          .filter(
            (msg) =>
              !msg.deletedForEveryone &&
              !(msg.deletedForUsers && msg.deletedForUsers.includes(currentUser.uid))
          )
          .sort((a, b) => a.date?.seconds - b.date?.seconds);

        setMessages(visibleMessages);
      } else {
        setMessages([]);
      }
    });

    return () => unSub();
  }, [data.chatId, currentUser.uid]);

  useEffect(() => {
    const grouped = [];
    let lastCategory = "";

    messages.forEach((message) => {
      const category = getDateCategory(message.date?.seconds);

      if (category !== lastCategory) {
        grouped.push({ category, messages: [message] });
        lastCategory = category;
      } else {
        grouped[grouped.length - 1].messages.push(message);
      }
    });

    setGroupedMessages(grouped);
  }, [messages]);

  const handleDelete = async (messageId, deleteForEveryone = false) => {
    const chatRef = doc(db, "chats", data.chatId);
    try {
      const docSnap = await getDoc(chatRef);
      if (docSnap.exists()) {
        const currentMessages = docSnap.data().messages || [];

        const updatedMessages = currentMessages.map((msg) => {
          if (msg.id !== messageId) return msg;

          if (deleteForEveryone) {
            return { ...msg, deletedForEveryone: true };
          } else {
            const deletedForUsers = msg.deletedForUsers || [];
            return {
              ...msg,
              deletedForUsers: [...new Set([...deletedForUsers, currentUser.uid])],
            };
          }
        });

        await updateDoc(chatRef, { messages: updatedMessages });
      }
    } catch (err) {
      console.error("Error deleting message:", err);
    }
  };

  return (
    <div className="messages">
      {groupedMessages.length === 0 ? (
        <p style={{ color: "#777", textAlign: "center", marginTop: "20px" }}>
          No messages yet.
        </p>
      ) : (
        groupedMessages.map((group, index) => (
          <div key={index}>
           
            <div
              style={{
                display: "flex",
                alignItems: "center",
                margin: "20px 0",
                gap: "10px",
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: "1px",
                  backgroundColor: "#D9D9D9",
                }}
              />
              <span
                style={{
                  fontSize: "14px",
                  color: "#D9D9D9",
                  textTransform: "uppercase",
                  fontWeight: "bold",
                  letterSpacing: "1px",
                  whiteSpace: "nowrap",
                }}
              >
                {group.category}
              </span>
              <div
                style={{
                  flex: 1,
                  height: "1px",
                  backgroundColor: "#D9D9D9",
                }}
              />
            </div>

       
            {group.messages.map((m) => (
              <Message
                key={m.id}
                message={m}
                onDeleteForMe={() => handleDelete(m.id, false)}
                onDeleteForEveryone={() => handleDelete(m.id, true)}
              />
            ))}
          </div>
        ))
      )}
    </div>
  );
};

export default Messages;