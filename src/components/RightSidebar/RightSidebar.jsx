import React, { useContext } from "react";
import "./RightSidebar.css";
import assets from "../../assets/assets";
import { AppContext } from "../../context/AppContext";
import { logout } from "../../config/firebase";
import { useNavigate } from "react-router-dom";

const RightSidebar = ({ isMobile, onBack }) => {
  const { selectedUser, messages } = useContext(AppContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (!selectedUser) {
    return <div className="rs"><p>Select a user to see info</p></div>;
  }

  const media = messages.filter(msg => msg.image);

  return (
    <div className="rs">

      {/* Back Button */}
      {isMobile && (
        <button className="mobile-back-btn" onClick={onBack}>← Back</button>
      )}

      <div className="rs-profile">
        <img src={selectedUser.avatar || assets.profile_img} alt="" />
        <h3>{selectedUser.name} <img src={assets.green_dot} className="dot" alt="" /></h3>
        <p>{selectedUser.bio || "Hey, I am using this chat app!"}</p>
      </div>

      <hr />

      <div className="rs-media">
        <p>Media</p>
        <div>
          {media.length > 0 ? media.map((m, i) => <img key={i} src={m.image} alt="" />) : <p>No media shared</p>}
        </div>
      </div>

      <hr />

      <button className="rs-logout" onClick={handleLogout}>Logout</button>
      
    </div>
  );
};

export default RightSidebar;


