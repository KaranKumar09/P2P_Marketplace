import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { getServerSession } from "next-auth";
import Image from "next/image";
import Link from "next/link";
import TimeAgoText from "@/components/common/TimeAgoText";
import { getBaseUrl } from "@/modules/url";

async function getChatList() {
  try{
    const baseUrl = getBaseUrl(headers());
    const res = await fetch(`${baseUrl}/api/chats/getList`, {
      method: "GET",
      headers: {
        Cookie: cookies().toString(),
      },
      cache: "no-store",
    });
    const json = await res.json();
    return json;
  }
  catch(e) {
    return {};
  }
}

export default async function MessageList() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const chatList = await getChatList();
  
  // Handle error or empty response
  if (!chatList || chatList.error || !Array.isArray(chatList) || chatList.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <div className="relative mb-8">
            <div className="w-28 h-28 mx-auto bg-gradient-to-br from-primary/20 to-secondary/20 rounded-3xl flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 28 28" className="text-primary/50"><path fill="currentColor" d="M14 3.5C8.201 3.5 3.5 8.201 3.5 14c0 1.884.496 3.65 1.363 5.178a.75.75 0 0 1 .07.575l-1.318 4.634l4.634-1.318a.75.75 0 0 1 .576.07A10.449 10.449 0 0 0 14 24.5c5.799 0 10.5-4.701 10.5-10.5S19.799 3.5 14 3.5ZM2 14C2 7.373 7.373 2 14 2s12 5.373 12 12s-5.373 12-12 12a11.95 11.95 0 0 1-5.637-1.404l-4.77 1.357a1.25 1.25 0 0 1-1.544-1.544l1.356-4.77A11.95 11.95 0 0 1 2 14Z"/></svg>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gradient-primary mb-2">No messages yet</h2>
          <p className="text-muted-foreground text-lg mb-8">Start conversations with buyers and sellers. All your messages will appear here.</p>
          <Link 
            href="/"
            className="inline-block bg-gradient-to-r from-primary via-indigo-500 to-secondary text-white font-bold py-3 px-8 rounded-2xl hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-1"
          >
            Browse Listings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 pb-12">
      <div className="max-w-4xl mx-auto mt-16 sm:mt-20 md:mt-[80px] px-3 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="mb-6 sm:mb-8 md:mb-12 animate-fade-in-scale">
          <div className="relative">
            <div className="absolute -left-4 top-0 w-1 h-8 sm:h-10 md:h-12 bg-gradient-to-b from-primary via-secondary to-transparent rounded-full"></div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gradient-primary mb-2 sm:mb-3">My Messages</h1>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground">Manage your conversations and connect with buyers and sellers</p>
          </div>
        </div>
        
        {/* Messages Grid */}
        <div className="space-y-2 sm:space-y-3 md:space-y-4">
          {
            chatList.reverse().map((chat, index) => {
              return (
                <Link 
                  className="group bg-white dark:bg-slate-800 rounded-lg sm:rounded-xl border border-primary/10 dark:border-primary/20 p-2 sm:p-3 md:p-4 flex items-center justify-between gap-2 sm:gap-3 md:gap-4 hover:shadow-lg hover:shadow-primary/10 dark:hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 dark:hover:border-primary/40" 
                  key={index} 
                  href={"/message/" + chat._id}
                >
                  <div className="flex items-center gap-2 sm:gap-3 md:gap-4 flex-1 min-w-0">
                    {/* Product Image Avatar */}
                    <div className="relative flex-shrink-0">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-md sm:rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20 overflow-hidden border border-primary/20 group-hover:border-primary/40 transition-all">
                        <Image 
                          src={"https://wsrv.nl?url=" + chat.itemInfo.images[0] + "&w=56&h=56&fit=cover&a=attention"} 
                          alt={chat.itemInfo.name} 
                          width={56} 
                          height={56} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
                        />
                      </div>
                      {/* Online indicator */}
                      <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded-full border border-white dark:border-slate-800"></div>
                    </div>
                    
                    {/* Chat Info */}
                    <div className="flex flex-col gap-0.5 sm:gap-1 flex-1 min-w-0">
                      <div className="font-bold text-xs sm:text-sm md:text-base text-foreground truncate">
                        {
                          chat.users.map((user, index) => {
                            if (user.name !== session.user.name) {
                              return <span key={index}>{user.name}</span>;
                            }
                          })
                        }
                      </div>
                      <div className="text-xs sm:text-sm text-muted-foreground line-clamp-1 flex items-center gap-1 sm:gap-2">
                        { chat.messages?.[0]?.sender?._id === chat.me?.[0]?._id ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" className="flex-shrink-0 text-primary"><path fill="currentColor" d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>
                        ) : null}
                        <span className="flex-1 truncate">{chat.messages?.[0]?.message || "No messages"}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Time Badge */}
                  <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                    <div className="text-right hidden sm:block">
                      <div className="text-xs bg-gradient-to-r from-primary/10 to-secondary/10 text-primary dark:text-secondary px-2 py-1 rounded-full">
                        {chat.messages?.[0]?.createdAt && <TimeAgoText date={new Date(chat.messages[0].createdAt)} />}
                      </div>
                    </div>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" className="sm:w-5 sm:h-5 md:w-6 md:h-6 text-primary/60 group-hover:text-primary transition-colors flex-shrink-0"><path fill="currentColor" d="M8.59 16.58L10 18l6-6-6-6-1.41 1.41L13.17 12z"/></svg>
                  </div>
                </Link>
              );
            })
          }
        </div>
      </div>
    </div>
  );
}