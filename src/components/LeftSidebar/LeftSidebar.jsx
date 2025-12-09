
import React, { useState, useEffect, useContext } from "react";
import "./LeftSidebar.css";
import assets from "../../assets/assets";
import { useNavigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../config/firebase";
import { AppContext } from "../../context/AppContext";

const LeftSidebar = ({ onOpenChat }) => {
  const navigate = useNavigate();
  const { userData, openChat } = useContext(AppContext);

  const [search, setSearch] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);

  useEffect(() => {
    const loadUsers = async () => {
      const usersRef = collection(db, "users");
      const snapshot = await getDocs(usersRef);
      const temp = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setAllUsers(temp);
    };
    loadUsers();
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setFilteredUsers([]);
      return;
    }

    const results = allUsers.filter(
      (u) => u.id !== userData?.id && u.name.toLowerCase().includes(search.toLowerCase())
    );

    setFilteredUsers(results);
  }, [search, allUsers, userData]);

  return (
    <div className="ls">
      <div className="ls-top">
        <div className="ls-nav">
          <img src={assets.logo} className="logo" alt="" />
          <div className="menu">
            <img src={assets.menu_icon} alt="" />
            <div className="sub-menu">
              <p onClick={() => navigate("/profile")}>Edit Profile</p>
              <hr />
              <p onClick={() => navigate("/")}>Logout</p>
            </div>
          </div>
        </div>

        <div className="ls-search">
          <img src={assets.search_icon} alt="" />
          <input
            type="text"
            placeholder="Search here.."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="ls-list">
        {(search ? filteredUsers : allUsers.filter(u => u.id !== userData?.id)).map((user, i) => (
          <div
            key={i}
            className="friends"
            onClick={() => {
              openChat(user);
              onOpenChat && onOpenChat();
            }}
          >
            <img src={user.avatar || assets.profile_img} alt="" />
            <div>
              <p>{user.name}</p>
              <span>{user.bio || "Hey there!"}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LeftSidebar;



