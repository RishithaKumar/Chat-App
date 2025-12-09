import React, { useContext, useState, useEffect, useRef } from "react";
import "./ChatBox.css";
import assets from "../../assets/assets";
import { AppContext } from "../../context/AppContext";

const ChatBox = ({ isMobile, onBack, onOpenProfile }) => {
  const { selectedUser, messages, sendMessage, userData } = useContext(AppContext);
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const scrollRef = useRef();

  const sortedMessages = [...messages].sort((a, b) => a.time - b.time);

  // useEffect(() => {
  //   if (scrollRef.current) {
  //     scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  //   }
  // }, [sortedMessages]);

  useEffect(() => {
  scrollRef.current?.scrollTo({
    top: scrollRef.current.scrollHeight,
    behavior: "smooth"
  });
}, [sortedMessages]);


  const handleSend = async () => {
    if (!text.trim() && !imageFile) return;
    await sendMessage(text.trim(), imageFile);
    setText("");
    setImageFile(null);
    setImagePreview(null);
  };

  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      setImageFile(e.target.files[0]);
      setImagePreview(URL.createObjectURL(e.target.files[0]));
    }
  };

  if (!selectedUser) {
    return <div className="chat-box"><p>Select a user to start chat</p></div>;
  }

  return (
    <div className="chat-box">

      {/* Back Button - Only Mobile */}
      {isMobile && (
        <button className="mobile-back-btn" onClick={onBack}>
          ← Back
        </button>
      )}

      {/* Header */}
      <div
        className="chat-user"
        onClick={() => isMobile && onOpenProfile()}
      >
        <img src={selectedUser.avatar || assets.profile_img} alt="" />
        <p>{selectedUser.name} <img className="dot" src={assets.green_dot} alt="" /></p>
      </div>

      {/* Messages */}
      <div className="chat-msg" ref={scrollRef}>
        {sortedMessages.map((msg, i) => (
          <div key={i} className={msg.senderId === userData.id ? "s-msg" : "r-msg"}>
            {msg.text && <p className="msg">{msg.text}</p>}
            {msg.image && <img className="msg-img" src={msg.image} alt="" />}
            <div>
              <img
                src={msg.senderId === userData.id ? userData.avatar || assets.profile_img : selectedUser.avatar || assets.profile_img}
                alt=""
              />
              <p>{new Date(msg.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Image Preview */}
      {imagePreview && (
        <div className="image-preview">
          <img src={imagePreview} alt="Preview" />
          <button onClick={() => { setImageFile(null); setImagePreview(null); }}>✕</button>
        </div>
      )}

      {/* Input */}
      <div className="chat-input">
        <input
          type="text"
          placeholder="Send a message"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <input type="file" id="image" accept="image/*" hidden onChange={handleImageChange} />
        <label htmlFor="image">
          <img src={assets.gallery_icon} alt="" />
        </label>
        <img src={assets.send_button} alt="Send" onClick={handleSend} />
      </div>

    </div>
  );
};

export default ChatBox;



