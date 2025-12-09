import { useState, useEffect, useContext } from "react";
import LeftSidebar from "../../components/LeftSidebar/LeftSidebar";
import ChatBox from "../../components/ChatBox/ChatBox";
import RightSidebar from "../../components/RightSidebar/RightSidebar";
import "./Chat.css";
import { AppContext } from "../../context/AppContext";

const Chat = () => {
  const { selectedUser } = useContext(AppContext);

  // list | chat | profile | desktop
  const [screen, setScreen] = useState("desktop");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // detect mobile resizing
  const handleResize = () => {
    const mobile = window.innerWidth < 768;
    setIsMobile(mobile);

    if (!mobile) {
      setScreen("desktop");
    } else {
      if (!selectedUser) setScreen("list");
      else setScreen("chat");
    }
  };

  useEffect(() => {
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, [selectedUser]);

  return (
    <div className="chat">
      <div className="chat-container">

        {/* LEFT SIDEBAR */}
        {(!isMobile || screen === "list") && (
          <LeftSidebar
            onOpenChat={() => setScreen("chat")}
          />
        )}

        {/* CHAT BOX */}
        {(!isMobile || screen === "chat") && (
          <ChatBox
            isMobile={isMobile}
            onBack={() => setScreen("list")}
            onOpenProfile={() => setScreen("profile")}
          />
        )}

        {/* RIGHT SIDEBAR */}
        {(!isMobile || screen === "profile") && (
          <RightSidebar
            isMobile={isMobile}
            onBack={() => setScreen("chat")}
          />
        )}

      </div>
    </div>
  );
};

export default Chat;





