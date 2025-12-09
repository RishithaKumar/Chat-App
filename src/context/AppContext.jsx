import {
  doc,
  getDoc,
  updateDoc,
  onSnapshot,
  setDoc,
  arrayUnion,
} from "firebase/firestore";
import { createContext, useState, useEffect } from "react";
import { auth, db } from "../config/firebase";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export const AppContext = createContext();

const AppContextProvider = ({ children }) => {
  const navigate = useNavigate();

  const [userData, setUserData] = useState(null);
  const [chatData, setChatData] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [messages, setMessages] = useState([]);

  let lastSeenInterval = null;

  //  LOAD USER DATA 
  const loadUserData = async (uid) => {
    try {
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) return;

      const data = userSnap.data();
      setUserData({ ...data, id: uid });

      if (data.avatar && data.name) navigate("/chat");
      else navigate("/profile");

      // Update lastSeen
      await updateDoc(userRef, { lastSeen: Date.now() });

      lastSeenInterval = setInterval(async () => {
        if (auth.currentUser) {
          await updateDoc(userRef, { lastSeen: Date.now() });
        }
      }, 60000);

      listenToChats(uid);
    } catch (error) {
      console.error("Load user error →", error);
    }
  };

  //  LISTEN TO CHATS 
  const listenToChats = (uid) => {
    const chatRef = doc(db, "chats", uid);

    return onSnapshot(chatRef, async (snapshot) => {
      if (!snapshot.exists()) {
        setChatData([]);
        return;
      }

      const chatItems = snapshot.data().chatsData || [];
      const enrichedChats = [];

      for (const item of chatItems) {
        const userRef = doc(db, "users", item.rId);
        const userSnap = await getDoc(userRef);

        enrichedChats.push({
          ...item,
          user: userSnap.data() || {},
        });
      }

      enrichedChats.sort((a, b) => b.updatedAt - a.updatedAt);
      setChatData(enrichedChats);
    });
  };

  //  GET CHAT ID 
  const getChatID = (id1, id2) => (id1 > id2 ? id1 + id2 : id2 + id1);

  //  OPEN CHAT 
  const openChat = async (otherUser) => {
    const chatId = getChatID(userData.id, otherUser.id);

    setSelectedUser(otherUser);
    setSelectedChatId(chatId);

    await createChatIfNotExist(chatId, otherUser);
    listenToMessages(chatId);
  };

  //  CREATE CHAT IF NOT EXIST 
  const createChatIfNotExist = async (chatId, otherUser) => {
    const chatRef1 = doc(db, "chats", userData.id);
    const chatRef2 = doc(db, "chats", otherUser.id);
    const messageRef = doc(db, "messages", chatId);

    const messageSnap = await getDoc(messageRef);

    if (!messageSnap.exists()) {
      await setDoc(messageRef, {
        messages: [],
        createdAt: Date.now(),
      });
    }

    await updateDoc(chatRef1, {
      chatsData: arrayUnion({
        rId: otherUser.id,
        lastMessage: "",
        updatedAt: Date.now(),
        messagesId: chatId,
        messageSeen: true,
      }),
    });

    await updateDoc(chatRef2, {
      chatsData: arrayUnion({
        rId: userData.id,
        lastMessage: "",
        updatedAt: Date.now(),
        messagesId: chatId,
        messageSeen: false,
      }),
    });
  };

  //  LISTEN TO MESSAGES 
  const listenToMessages = (chatId) => {
    const msgRef = doc(db, "messages", chatId);

    return onSnapshot(msgRef, (snapshot) => {
      if (snapshot.exists()) {
        setMessages(snapshot.data().messages || []);
      }
    });
  };

  // SEND MESSAGE 
  const sendMessage = async (text = "", imageFile = null) => {
    if (!text && !imageFile) return;

    try {
      let imageUrl = null;

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        formData.append("upload_preset", "unsigned_upload");

        const cloudRes = await axios.post(
          "https://api.cloudinary.com/v1_1/dvhiw73uj/image/upload",
          formData
        );

        imageUrl = cloudRes.data.secure_url;
      }

      const newMessage = {
        senderId: userData.id,
        text: text || null,
        image: imageUrl,
        time: Date.now(),
      };

      const msgRef = doc(db, "messages", selectedChatId);
      await updateDoc(msgRef, {
        messages: arrayUnion(newMessage),
      });

      const senderChatsRef = doc(db, "chats", userData.id);
      await updateDoc(senderChatsRef, {
        chatsData: arrayUnion({
          rId: selectedUser.id,
          lastMessage: text || "📷 Image",
          updatedAt: Date.now(),
          messagesId: selectedChatId,
          messageSeen: true,
        }),
      });

      const receiverChatsRef = doc(db, "chats", selectedUser.id);
      await updateDoc(receiverChatsRef, {
        chatsData: arrayUnion({
          rId: userData.id,
          lastMessage: text || "📷 Image",
          updatedAt: Date.now(),
          messagesId: selectedChatId,
          messageSeen: false,
        }),
      });
    } catch (error) {
      console.error("Image send error →", error);
    }
  };

  // CLEANUP 
  useEffect(() => {
    return () => {
      if (lastSeenInterval) clearInterval(lastSeenInterval);
    };
  }, []);

  return (
    <AppContext.Provider
      value={{
        userData,
        setUserData, // <-- FIX ADDED
        chatData,
        selectedUser,
        selectedChatId,
        messages,
        loadUserData,
        openChat,
        sendMessage,
        setSelectedUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default AppContextProvider;



