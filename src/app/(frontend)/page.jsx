"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { cardData } from "./dashboarddata";
import { Spinner } from "react-bootstrap"; 

const Dashboard = () => {
  const router = useRouter();
  const [role, setRole] = useState("");
  const [loadingCardIndex, setLoadingCardIndex] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const user = localStorage.getItem("user");
      if (user) {
        const parsed = JSON.parse(user);
        setRole(parsed?.role || "");
      }
    }
  }, []);

  const handleClick = (path, index) => {
    setLoadingCardIndex(index);
    setTimeout(() => {
      router.push(path);
    }, 500); 
  };

  const renderCards = (items) =>
    items.map((item, i) => (
      <div
        key={i}
        className="w-1/2 md:w-1/3 lg:w-1/4 p-3"

        onClick={() => handleClick(item.path, i)}
      >
   <div
  className={`backdrop-blur-md bg-white/10 border border-white/20 shadow-lg rounded-2xl p-6 text-center transition-transform duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer min-h-[220px] flex flex-col justify-center ${item.textColor || ""}`}
  style={{ backgroundColor: item.customBg || "rgba(22, 14, 14, 0.62)" }}
>

          {loadingCardIndex === i ? (
            <div className="flex flex-col items-center justify-center h-32">
              <Spinner animation="border" variant="light" />
              <p className="mt-2 text-sm text-gray-200">Loading...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-2">
              <div className="text-4xl">{item.icon}</div>
              <h3 className="text-xl font-semibold tracking-wide">{item.title}</h3>
              <p className="text-md font-medium opacity-80">{item.text}</p>
            </div>
          )}
        </div>
      </div>
    ));

    return (
      <div
      className="relative pt-12 bg-cover bg-center text-white min-h-screen"
      style={{
        backgroundImage: `url('/login.jpeg')`
      }}
    >
        <div className="absolute inset-0 bg-black bg-opacity-50 z-0"></div>
    
        <div className="relative z-10 text-center py-10">
          <h2
            className="text-4xl font-extrabold tracking-wide drop-shadow-2xl px-4 py-2 inline-block"
            style={{
              color: '#FFD700',
              textShadow: '2px 2px 4px #000',
              transform: 'translateY(2px)',
            }}
          >
            JODHPUR MINES
          </h2>
        </div>
    
        <div className="relative z-10 max-w-7xl mx-auto px-4 pb-10">
          <div className="flex flex-wrap -mx-3 justify-center">
            {renderCards(cardData[role] || [])}
          </div>
        </div>
      </div>
    );
    
};

export default Dashboard;
