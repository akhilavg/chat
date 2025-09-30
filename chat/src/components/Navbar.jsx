import React, { useContext, useEffect, useState } from 'react';
import { signOut } from "firebase/auth";
import { auth } from '../firebase';
import { AuthContext } from '../context/AuthContext';
import { LogOut } from 'lucide-react';

const Navbar = () => {
  const { currentUser } = useContext(AuthContext);
  const defaultIcon = "https://cdn-icons-png.flaticon.com/512/847/847969.png";
  const [imgSrc, setImgSrc] = useState(defaultIcon);

  useEffect(() => {
    if (currentUser?.photoURL) {
      setImgSrc(currentUser.photoURL);
      console.log("Photo URL set to:", currentUser.photoURL);
    } else {
      setImgSrc(defaultIcon);
    }
  }, [currentUser]);

  if (!currentUser) return null;

  return (
    <div className='navbar' style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '10px 20px',
      backgroundColor: '#f5f5f5',
    }}>
      
      <div className="user-info" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        {/* <img 
          src={imgSrc}
          alt="User Icon"
          onError={() => setImgSrc(defaultIcon)}
          style={{ width: 30, height: 30, borderRadius: '50%' }}
        /> */}
        <img 
  src={imgSrc}
  alt="User Icon"
  onError={() => setImgSrc(defaultIcon)}
  referrerPolicy="no-referrer"
  style={{ width: 30, height: 30, borderRadius: '50%' }}
/>

        <span style={{ fontSize: "16px", fontWeight: "500" }}>
          {currentUser.displayName || "User"}
        </span>
      </div>

      
      <button
        onClick={() => signOut(auth)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
        }}
        title="Logout"
      >
        <LogOut color="#4399FF" size={24} />
      </button>
    </div>
  );
};

export default Navbar;
