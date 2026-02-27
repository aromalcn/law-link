import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { Send, User, Paperclip, FileText, Download, Loader2 } from 'lucide-react';

function Chat({ receiverId }) {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const markAsRead = async () => {
    if (!user || !receiverId) return;
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('receiver_id', user.id)
      .eq('sender_id', receiverId)
      .eq('is_read', false);
    
    if (error) console.error('Error marking as read:', error);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!user || !receiverId) return;

    // Fetch existing messages
    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true });

      if (error) console.error('Error fetching messages:', error);
      else {
        setMessages(data || []);
      }
      setLoading(false);
      scrollToBottom();
    };

    fetchMessages();

    // Subscribe to new messages
    const channel = supabase
      .channel('public:messages')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages',
        filter: `receiver_id=eq.${user.id}` 
      }, (payload) => {
        if (payload.new.sender_id === receiverId) {
          setMessages((prev) => [...prev, payload.new]);
          setTimeout(markAsRead, 100); // Small delay to ensure DB sync
          scrollToBottom();
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, receiverId]);

  useEffect(() => {
    if (messages.some(m => !m.is_read && m.receiver_id === user?.id)) {
      markAsRead();
    }
  }, [messages, user?.id]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    await sendMessage({ content: newMessage });
    setNewMessage('');
  };

  const sendMessage = async (messageData) => {
    const messageObj = {
      sender_id: user.id,
      receiver_id: receiverId,
      ...messageData
    };

    try {
      const { data, error } = await supabase.from('messages').insert([messageObj]).select();
      if (error) throw error;
      
      setMessages((prev) => [...prev, data[0]]);
      scrollToBottom();
    } catch (err) {
      console.error('Error sending message:', err.message);
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `chat/${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('chat-documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      await sendMessage({
        file_path: filePath,
        file_name: file.name,
        content: `Shared a file: ${file.name}`
      });
    } catch (err) {
      console.error('Error uploading file:', err);
      alert(`Failed to upload file: ${err.message || 'Unknown error'}`);
    } finally {
      setUploading(false);
      e.target.value = ''; // Reset input
    }
  };

  const getPublicUrl = (path) => {
    const { data } = supabase.storage.from('chat-documents').getPublicUrl(path);
    return data.publicUrl;
  };

  return (
    <div className="chat-container glass" style={{ height: '600px', display: 'flex', flexDirection: 'column', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '1.25rem 2rem', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <User size={20} />
        </div>
        <div>
          <div style={{ fontWeight: 600 }}>Legal Console</div>
          <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>Secure encrypted connection</div>
        </div>
      </div>

      {/* Messages Area */}
      <div style={{ flex: 1, padding: '2rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {messages.map((msg, i) => {
          const isMe = msg.sender_id === user.id;
          return (
            <div key={i} style={{ alignSelf: isMe ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
              <div style={{ 
                padding: '1rem', borderRadius: 'var(--radius-md)', 
                background: isMe ? 'var(--primary)' : 'var(--bg-offset)',
                color: isMe ? 'white' : 'var(--text-main)',
                border: isMe ? 'none' : '1px solid var(--accent)',
                boxShadow: 'var(--shadow-sm)'
              }}>
                {msg.file_path ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {/* Image Preview */}
                    {msg.file_name?.match(/\.(jpg|jpeg|png|gif|webp)$/i) && (
                      <div style={{ borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.1)' }}>
                        <img 
                          src={getPublicUrl(msg.file_path)} 
                          alt={msg.file_name}
                          style={{ maxWidth: '100%', maxHeight: '300px', display: 'block', cursor: 'pointer' }}
                          onClick={() => window.open(getPublicUrl(msg.file_path), '_blank')}
                        />
                      </div>
                    )}
                    
                    {/* File Info Bar */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-sm)' }}>
                      <FileText size={20} />
                      <span style={{ fontSize: '0.85rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{msg.file_name}</span>
                      <a 
                        href={getPublicUrl(msg.file_path)} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{ marginLeft: 'auto', color: isMe ? 'white' : 'var(--primary)' }}
                        download={msg.file_name}
                      >
                        <Download size={18} />
                      </a>
                    </div>
                    
                    {msg.content && msg.content !== `Shared a file: ${msg.file_name}` && (
                      <div style={{ fontSize: '0.9rem' }}>{msg.content}</div>
                    )}
                  </div>
                ) : (
                  msg.content
                )}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem', textAlign: isMe ? 'right' : 'left' }}>
                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} style={{ padding: '1.5rem 2rem', borderTop: '1px solid var(--accent)', display: 'flex', gap: '1rem', background: 'white' }}>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          style={{ display: 'none' }} 
        />
        <button 
          type="button" 
          onClick={handleFileClick}
          disabled={uploading}
          style={{ color: 'var(--text-muted)', cursor: uploading ? 'not-allowed' : 'pointer' }}
        >
          {uploading ? <Loader2 size={20} className="animate-spin" /> : <Paperclip size={20} />}
        </button>
        <input 
          type="text" placeholder="Type your message..." 
          value={newMessage} onChange={(e) => setNewMessage(e.target.value)}
          style={{ flex: 1, padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)', outline: 'none' }}
        />
        <button type="submit" className="btn-primary" style={{ padding: '0.75rem' }}><Send size={20} /></button>
      </form>
    </div>
  );
}

export default Chat;
