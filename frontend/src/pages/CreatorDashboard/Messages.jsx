import { useState, useEffect, useRef } from 'react';
import { CreatorSidebar } from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/axios';
import toast from 'react-hot-toast';

const Messages = ({ SidebarComponent }) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    API.get('/messages/conversations').then(r => setConversations(r.data.conversations)).catch(() => {});
  }, []);

  useEffect(() => {
    if (selected) {
      API.get(`/messages/${selected._id}`).then(r => setMessages(r.data.messages)).catch(() => {});
    }
  }, [selected]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      const { data } = await API.post('/messages/send', { receiverId: selected._id, content: text });
      setMessages(prev => [...prev, data.message]);
      setText('');
    } catch { toast.error('Failed to send'); }
    finally { setSending(false); }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SidebarComponent />
      <main className="flex-1 flex">
        {/* Conversations List */}
        <div className="w-72 bg-white border-r flex flex-col">
          <div className="p-4 border-b"><h2 className="font-bold text-lg">Messages</h2></div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <p className="text-gray-400 text-center py-10 text-sm">No conversations yet</p>
            ) : conversations.map(c => (
              <div key={c.user?._id} onClick={() => setSelected(c.user)}
                className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 border-b transition-colors ${selected?._id === c.user?._id ? 'bg-purple-50 border-l-2 border-l-primary' : ''}`}>
                <img src={c.user?.avatar || `https://ui-avatars.com/api/?name=${c.user?.name}&background=6c5ce7&color=fff`}
                  alt={c.user?.name} className="w-10 h-10 rounded-full" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{c.user?.name}</p>
                  <p className="text-xs text-gray-400 truncate">{c.lastMessage?.content}</p>
                </div>
                {c.unreadCount > 0 && <span className="bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{c.unreadCount}</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center"><p className="text-4xl mb-3">💬</p><p>Select a conversation to start chatting</p></div>
            </div>
          ) : (
            <>
              <div className="p-4 bg-white border-b flex items-center gap-3">
                <img src={selected.avatar || `https://ui-avatars.com/api/?name=${selected.name}&background=6c5ce7&color=fff`}
                  alt={selected.name} className="w-10 h-10 rounded-full" />
                <div>
                  <p className="font-semibold">{selected.name}</p>
                  <p className="text-xs text-gray-400 capitalize">{selected.role}</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-3">
                {messages.map(m => (
                  <div key={m._id} className={`flex ${m.senderId === user._id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${m.senderId === user._id ? 'bg-primary text-white rounded-br-sm' : 'bg-white border rounded-bl-sm'}`}>
                      {m.content}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className="p-4 bg-white border-t flex gap-3">
                <input value={text} onChange={e => setText(e.target.value)} className="input flex-1"
                  placeholder="Type a message..." />
                <button type="submit" disabled={sending || !text.trim()} className="btn-primary disabled:opacity-60">Send</button>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export const CreatorMessages = () => <Messages SidebarComponent={CreatorSidebar} />;
export default CreatorMessages;
