import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { ChatContext } from "../context/ChatContext";
import { db } from "../firebase";
import { Check } from "lucide-react";

const Chats = () => {
  const [chats, setChats] = useState({});
  const { currentUser } = useContext(AuthContext);
  const { dispatch } = useContext(ChatContext);

  const defaultUserIcon = "https://cdn-icons-png.flaticon.com/512/847/847969.png";

  useEffect(() => {
    if (!currentUser?.uid) return;

    const unsub = onSnapshot(doc(db, "userChats", currentUser.uid), (docSnap) => {
      if (docSnap.exists()) {
        setChats(docSnap.data());
      }
    });

    return () => unsub();
  }, [currentUser?.uid]);

  const handleSelect = async (userInfo, chatId) => {
    dispatch({ type: "CHANGE_USER", payload: userInfo });

    // Reset unread count for current user
    await updateDoc(doc(db, "userChats", currentUser.uid), {
      [chatId + ".unreadCount"]: 0,
    });
  };

  const formatTime = (timestamp) => {
    if (!timestamp?.seconds) return "";
    const date = new Date(timestamp.seconds * 1000);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="chats">
      {Object.entries(chats)
        .sort((a, b) => b[1]?.date?.seconds - a[1]?.date?.seconds)
        .map(([chatId, chatData]) => {
          const unreadCount = chatData?.unreadCount || 0;
          const lastMessage = chatData?.lastMessage;
          const time = formatTime(chatData?.date);
          const isSentByCurrentUser = lastMessage?.senderId === currentUser.uid;
          const isSeen = isSentByCurrentUser && unreadCount === 0;

          return (
            <div
              className="userChat"
              key={chatId}
              onClick={() => handleSelect(chatData.userInfo, chatId)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px",
                borderBottom: "1px solid #eee",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <img
                  src={chatData.userInfo.photoURL || defaultUserIcon}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = defaultUserIcon;
                  }}
                  alt="User avatar"
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
                <div className="userChatInfo">
                  <span style={{ fontWeight: "500", color: "#4399FF" }}>
                    {chatData.userInfo.displayName}
                  </span>
                  <p
                    style={{
                      color: "#888",
                      fontSize: "14px",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    {lastMessage?.text || "Start a chat"}
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: "4px",
                }}
              >
                <span style={{ fontSize: "12px", color: "#aaa" }}>{time}</span>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  {unreadCount > 0 ? (
                    <span
                      className="unread-badge"
                      style={{
                        backgroundColor: "#4399FF",
                        color: "#fff",
                        fontSize: "12px",
                        padding: "2px 6px",
                        borderRadius: "10px",
                        minWidth: "20px",
                        textAlign: "center",
                        fontWeight: "bold",
                      }}
                    >
                      {unreadCount}
                    </span>
                  ) : (
                    isSeen && <Check size={16} color="#4399FF" />
                  )}
                </div>
              </div>
            </div>
          );
        })}
    </div>
  );
};

export default Chats;
