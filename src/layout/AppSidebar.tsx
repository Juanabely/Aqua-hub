import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";

// Import icons from the icon library
import {
  ChevronDownIcon,
  GridIcon,
  UserCircleIcon,
  DollarLineIcon,
  AlertIcon,
  UserIcon,
} from "../icons";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../context/AuthContext";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

const navItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Dashboard",
    path: "/dashboard",
  },
  {
    icon: <UserCircleIcon />,
    name: "Profile",
    path: "/profile",
  },
  {
    icon: <DollarLineIcon />,
    name: "Transactions",
    path: "/transactions",
  },
  {
    icon: <GridIcon />,
    name: "Community Map",
    path: "/maps",
  },
  {
    icon: <AlertIcon />,
    name: "Announcements",
    path: "/announcements",
  },
];

const adminItems: NavItem[] = [
  {
    icon: <UserIcon />,
    name: "User Management",
    path: "/admin/users",
  },
  {
    icon: <DollarLineIcon />,
    name: "Finances",
    path: "/admin/finances",
  },
  {
    icon: <AlertIcon />,
    name: "Announcements",
    path: "/admin/announcements",
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered, toggleMobileSidebar } = useSidebar();
  const location = useLocation();
  const { user } = useAuth();
  const [isMobile, setIsMobile] = useState(false);

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "admin";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});

  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const toggleSubmenu = useCallback(
    (type: "main" | "admin", index: number) => {
      setOpenSubmenu((prev) => {
        if (prev?.type === type && prev?.index === index) {
          return null;
        }
        return { type, index };
      });
    },
    []
  );

  const handleMouseEnter = useCallback(() => {
    if (!isMobile) { // Only on desktop
      setIsHovered(true);
    }
  }, [setIsHovered, isMobile]);

  const handleMouseLeave = useCallback(() => {
    if (!isMobile && !isExpanded) { // Only on desktop
      setIsHovered(false);
    }
  }, [isExpanded, setIsHovered, isMobile]);

  // Close mobile sidebar when clicking on a link
  const handleLinkClick = useCallback(() => {
    if (isMobile) {
      toggleMobileSidebar();
    }
  }, [toggleMobileSidebar, isMobile]);

  useEffect(() => {
    if (openSubmenu) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      const element = subMenuRefs.current[key];
      if (element) {
        setSubMenuHeight((prev) => ({
          ...prev,
          [key]: element.scrollHeight,
        }));
      }
    }
  }, [openSubmenu]);

  const renderNavItem = (
    item: NavItem,
    index: number,
    type: "main" | "admin"
  ) => {
    const isActive = location.pathname === item.path;
    const isOpen = openSubmenu?.type === type && openSubmenu?.index === index;
    const key = `${type}-${index}`;

    const handleSubmenuToggle = () => {
      if (item.subItems) {
        toggleSubmenu(type, index);
      }
    };

    if (item.subItems) {
      return (
        <div key={key} className="mb-2">
          <button
            onClick={handleSubmenuToggle}
            className={`flex items-center justify-between w-full px-4 py-3 text-sm font-medium transition-colors rounded-lg group ${
              isActive
                ? "bg-brand-500 text-white"
                : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className={`size-5 ${isExpanded || isHovered ? "" : "mx-auto"}`}>
                {item.icon}
              </span>
              <span
                className={`transition-opacity ${
                  isExpanded || isHovered ? "opacity-100" : "opacity-0"
                }`}
              >
                {item.name}
              </span>
            </div>
            <ChevronDownIcon
              className={`size-4 transition-transform ${
                isOpen ? "rotate-180" : ""
              } ${isExpanded || isHovered ? "opacity-100" : "opacity-0"}`}
            />
          </button>
          <div
            ref={(el) => { subMenuRefs.current[key] = el; }}
            className={`overflow-hidden transition-all duration-300 ${
              isExpanded || isHovered ? "" : "hidden"
            }`}
            style={{
              height: isOpen ? `${subMenuHeight[key] || 0}px` : "0px",
            }}
          >
            <div className="py-2 pl-8">
              {item.subItems.map((subItem, subIndex) => (
                <Link
                  key={subIndex}
                  to={subItem.path}
                  className={`block px-4 py-2 text-sm transition-colors rounded-lg ${
                    location.pathname === subItem.path
                      ? "bg-brand-500 text-white"
                      : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                  }`}
                >
                  {subItem.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      );
    }

    return (
      <Link
        key={key}
        to={item.path || "#"}
        onClick={handleLinkClick}
        className={`flex items-center gap-3 px-4 py-3 mb-2 text-sm font-medium transition-colors rounded-lg group ${
          isActive
            ? "bg-brand-500 text-white"
            : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
        }`}
      >
        <span className={`size-5 ${isExpanded || isHovered || isMobileOpen ? "" : "mx-auto"}`}>
          {item.icon}
        </span>
        <span
          className={`transition-opacity ${
            isExpanded || isHovered || isMobileOpen ? "opacity-100" : "opacity-0"
          }`}
        >
          {item.name}
        </span>
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 z-[100000] bg-black bg-opacity-50 md:hidden"
          onClick={toggleMobileSidebar}
        />
      )}
      
      <aside
        className={`fixed left-0 top-0 z-[100001] h-screen bg-white border-r border-gray-200 transition-all duration-300 dark:bg-gray-900 dark:border-gray-800 ${
          // Mobile: show/hide based on isMobileOpen
          isMobile 
            ? isMobileOpen 
              ? "w-64 translate-x-0" 
              : "w-64 -translate-x-full"
            // Desktop: normal behavior
            : isExpanded 
              ? "w-64" 
              : "w-16"
        } ${isHovered && !isExpanded && !isMobile ? "w-64" : ""}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 border-b border-gray-200 dark:border-gray-800">
            <div className={`flex items-center gap-3 transition-opacity ${isExpanded || isHovered || isMobileOpen ? "opacity-100" : "opacity-0"}`}>
              <img 
                src="/favicon.png" 
                alt="AquaHub Logo" 
                className="w-8 h-8"
              />
              <h1 className="text-xl font-bold text-brand-500">AquaHub</h1>
            </div>
            {/* Show only favicon when collapsed */}
            <div className={`transition-opacity ${!isExpanded && !isHovered && !isMobileOpen ? "opacity-100" : "opacity-0"}`}>
              <img 
                src="/favicon.png" 
                alt="AquaHub Logo" 
                className="w-8 h-8"
              />
            </div>
          </div>

          {/* Navigation */}
          <div className="flex-1 px-4 py-6 overflow-y-auto">
            {/* Main Navigation Items */}
            {navItems.map((item, index) =>
              renderNavItem(item, index, "main")
            )}

            {/* Admin Items (only for admin users) */}
            {user?.role === 'admin' && (
              <>
                <div className="my-4 border-t border-gray-200 dark:border-gray-800"></div>
                {adminItems.map((item, index) =>
                  renderNavItem(item, index, "admin")
                )}
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
export default AppSidebar;
