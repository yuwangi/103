interface UserListProps {
  users: string[];
}

export const UserList = ({ users }: UserListProps) => {
  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-slate-100/50 bg-white/40 backdrop-blur-sm">
        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center">
          <svg className="w-4 h-4 mr-2 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          在线用户 <span className="ml-2 bg-primary-100 text-primary-600 py-0.5 px-2 rounded-full text-xs">{users.length}</span>
        </h3>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
        {users.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-slate-400">
            <svg className="w-8 h-8 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p className="text-xs">暂无在线用户</p>
          </div>
        ) : (
          users.map((username, index) => (
            <div
              key={`${username}-${index}`}
              className="group flex items-center space-x-3 p-2.5 rounded-xl hover:bg-white/60 transition-all duration-200 cursor-default border border-transparent hover:border-white/50 hover:shadow-sm"
            >
              <div className="relative">
                <div className="w-9 h-9 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-sm shadow-sm group-hover:scale-105 transition-transform duration-200">
                  {username.charAt(0).toUpperCase()}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full shadow-sm"></span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700 truncate group-hover:text-primary-700 transition-colors">
                  {username}
                </p>
                <p className="text-[10px] text-slate-400 truncate">Online</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
