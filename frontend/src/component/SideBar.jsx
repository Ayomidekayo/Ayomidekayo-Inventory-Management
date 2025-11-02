import React, { useEffect, useState } from 'react';
import {
  Package,
  Boxes,
  ShoppingCart,
  Truck,
  Users,
  UserCircle,
  LogOut,
  BarChart3,
  Settings,
  Bell, // ✅ Added
} from "lucide-react";
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SideBar = () => {
 const menuItems = [
    { name: "Dashboard", path: "/admin-dashboard", icon: Boxes, isParent: true },
    { name: "Items", path: "/admin-dashboard/items", icon: ShoppingCart },
    { name: "Notifications", path: "/admin-dashboard/notifications", icon: Bell },
    { name: "Users", path: "/admin-dashboard/users", icon: Users },
    { name: "Releases", path: "/admin-dashboard/releases", icon: Truck },
    { name: "Reports", path: "/admin-dashboard/reports", icon: BarChart3 },
    { name: "Profile", path: "/admin-dashboard/profile", icon: UserCircle },
    { name: "Settings", path: "/admin-dashboard/settings", icon: Settings },
    { name: "Logout", path: "/admin-dashboard/logout", icon: LogOut },
  ];

  const userItems = [
    { name: "Items", path: "/user-dashboard/items", icon: ShoppingCart },
    { name: "Profile", path: "/user-dashboard/profile", icon: UserCircle },
    { name: "Logout", path: "/user-dashboard/logout", icon: LogOut },
  ];
    const {user}=useAuth();
    const [menuLinks,setMenuLinks]=useState(userItems);

   useEffect(() => {
  if (user && (user.role === "admin" || user.role === "superadmin")) {
    setMenuLinks(menuItems);
  } else {
    setMenuLinks(userItems);
  }
}, [user]);


  return (
    <div className="flex flex-col h-screen p-3 bg-black text-white w-16 md:w-64 fixed">
      <div className="flex items-center justify-center h-16">
        <span className="hidden md:block text-xl font-bold">Store MS</span>
        <span className=" md:hidden text-xl font-bold text-gray-300">SMS</span>
      </div>

      <div className="">
        <ul className="space-y-2 p-2">
          {menuLinks.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.name}>
                <NavLink
                  end={item.isParent}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 p-2 rounded-md transition duration-200 ${
                      isActive
                        ? 'bg-gray-700 text-white'
                        : 'hover:bg-gray-800 text-gray-300'
                    }`
                  }
                >
                  <Icon className="w-5 h-10" />
                  <span className="ml-4 hidden md:block">{item.name}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default SideBar;
