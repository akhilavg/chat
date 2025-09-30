import React, { useContext } from "react";
import Messages from "./Messages";
import Input from "./Input";
import { ChatContext } from "../context/ChatContext";

const Chat = () => {
  const { data } = useContext(ChatContext);
  const defaultUserIcon = "https://cdn-icons-png.flaticon.com/512/847/847969.png"; // default icon

  return (
    <div className="chat">
      <div className="chatInfo">
        {data.user?.uid && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <img
              src={data.user.photoURL || defaultUserIcon}
              onError={(e) => (e.target.src = defaultUserIcon)}
              alt="User"
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
            <span>{data.user.displayName}</span>
          </div>
        )}
      </div>
      <Messages />
      <Input />
    </div>
  );
};

export default Chat;
