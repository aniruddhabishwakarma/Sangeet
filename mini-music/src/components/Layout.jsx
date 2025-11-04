import React, { useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import { Outlet } from "react-router-dom";

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="bg-black min-h-screen text-white flex flex-col">
      <Navbar />
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="ml-[17rem] pt-[4.5rem] pb-2 pr-2 flex-1 flex flex-col">
        <main className="flex-1 bg-black text-white overflow-auto">
          <Outlet context={{ collapsed }} />
        </main>
        <Footer collapsed={collapsed} />
      </div>
    </div>
  );
};

export default Layout;
