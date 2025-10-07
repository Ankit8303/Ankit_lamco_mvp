import React, { useEffect, useState } from "react";
import "./Header.css";
import { BiMenuAltRight } from "react-icons/bi";
import { getMenuStyles } from "../../utils/common";
import useHeaderColor from "../../hooks/useHeaderColor";
import OutsideClickHandler from "react-outside-click-handler";
import { Link, NavLink } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import ProfileMenu from "../ProfileMenu/ProfileMenu";
import AddPropertyModal from "../AddPropertyModal/AddPropertyModal";
import useAuthCheck from "../../hooks/useAuthCheck.jsx";
import axios from "axios";

const Header = () => {
  const [menuOpened, setMenuOpened] = useState(false);
  const headerColor = useHeaderColor();
  const [modalOpened, setModalOpened] = useState(false);
  const { loginWithPopup, isAuthenticated, user, logout } = useAuth0();
  const { address, isConnected } = useAccount();
  const { validateLogin } = useAuthCheck();

  const handleAddPropertyClick = () => {
    if (validateLogin()) {
      setModalOpened(true);
    }
  };

  useEffect(() => {
    const createUser = async () => {
      if (isAuthenticated && user) {
        try {
          const response = await axios.post(
            "https://real-estate-server-depi.vercel.app/api/user/register",
            { email: user.email }
          );
          console.log("User created/exists:", response.data);
        } catch (error) {
          console.error("Error creating user:", error);
        }
      }
    };
    createUser();
  }, [isAuthenticated, user]);

  return (
    <section className="h-wrapper" style={{ background: headerColor }}>
      <div className="flexCenter innerWidth paddings h-container">
        <Link to="/">
          <img src="./logo.png" alt="logo" width={100} />
        </Link>

        <OutsideClickHandler onOutsideClick={() => setMenuOpened(false)}>
          <div className="flexCenter h-menu" style={getMenuStyles(menuOpened)}>
            <NavLink to="/">Home</NavLink>
            <NavLink to="/properties">Properties</NavLink>
            <NavLink to="/contact">Contact</NavLink>

            <div onClick={handleAddPropertyClick}>Add Property</div>
            <AddPropertyModal opened={modalOpened} setOpened={setModalOpened} />

            {!isAuthenticated ? (
              <button className="button" onClick={loginWithPopup}>
                Login
              </button>
            ) : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  marginLeft: "15px",
                }}
              >
                <ProfileMenu user={user} logout={logout} />
                <ConnectButton
                  label={
                    isConnected
                      ? `${address.slice(0, 6)}...${address.slice(-4)}`
                      : "Connect Wallet"
                  }
                  showBalance={false}
                  accountStatus="address"
                />
              </div>
            )}
          </div>
        </OutsideClickHandler>

        <div
          className="menu-icon"
          onClick={() => setMenuOpened((prev) => !prev)}
        >
          <BiMenuAltRight size={30} />
        </div>
      </div>
    </section>
  );
};

export default Header;
