import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({ children }) {
    return (
        <div className="flex pt-16"> {/* pt-16 = navbar space */}

            {/* SIDEBAR */}
            <Sidebar />

            {/* CONTENT */}
            <div className="flex-1 bg-[#f5f6ff] min-h-screen p-6">
                {children}
            </div>

        </div>
    );
}