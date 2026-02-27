import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import Chat from './Chat';
import { User, MessageSquare } from 'lucide-react';

function MessagesView() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [contactSearch, setContactSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    
    fetchAllUsers();

    // Subscribe to ALL messages involving this user to update unread counts in real-time
    const channel = supabase
      .channel('unread_updates')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'messages'
      }, (payload) => {
        // Only refresh if the message involves the current user
        const target = payload.new || payload.old;
        if (target && (target.receiver_id === user.id || target.sender_id === user.id)) {
          fetchAllUsers();
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchAllUsers = async () => {
    try {
      // Fetch profiles
      const { data: profiles, error: pError } = await supabase
        .from('profiles')
        .select('id, full_name, role')
        .neq('id', user.id);

      if (pError) throw pError;

      // Fetch ALL messages involving current user for sorting and unread counts
      const { data: messages, error: mError } = await supabase
        .from('messages')
        .select('sender_id, receiver_id, created_at, is_read')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (mError) throw mError;

      // Process message data
      const contactMeta = {};
      messages.forEach(m => {
        const partnerId = m.sender_id === user.id ? m.receiver_id : m.sender_id;
        
        if (!contactMeta[partnerId]) {
          contactMeta[partnerId] = { unread_count: 0, last_message_at: m.created_at };
        }
        
        if (m.receiver_id === user.id && !m.is_read) {
          contactMeta[partnerId].unread_count += 1;
        }
      });

      const processedContacts = profiles.map(p => ({
        ...p,
        unread_count: contactMeta[p.id]?.unread_count || 0,
        last_message_at: contactMeta[p.id]?.last_message_at || null
      }));

      // Sort: 1. Those with messages (latest first), 2. Those without (alphabetical)
      processedContacts.sort((a, b) => {
        if (a.last_message_at && b.last_message_at) {
          return new Date(b.last_message_at) - new Date(a.last_message_at);
        }
        if (a.last_message_at) return -1;
        if (b.last_message_at) return 1;
        return a.full_name.localeCompare(b.full_name);
      });

      setContacts(processedContacts);
    } catch (err) {
      console.error('Error fetching users:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredContacts = contacts.filter(c => 
    c.full_name?.toLowerCase().includes(contactSearch.toLowerCase()) ||
    c.role?.toLowerCase().includes(contactSearch.toLowerCase())
  );

  if (loading) return <div>Loading conversations...</div>;

  return (
    <div style={{ display: 'flex', gap: '2rem', height: '100%' }}>
      {/* Contact List */}
      <div style={{ width: '300px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Messages</h2>
        
        <div style={{ position: 'relative', marginBottom: '1rem' }}>
          <input 
            type="text" 
            placeholder="Search contacts..." 
            value={contactSearch}
            onChange={(e) => setContactSearch(e.target.value)}
            style={{ 
              width: '100%', padding: '0.6rem 1rem', borderRadius: 'var(--radius-md)', 
              border: '1px solid var(--accent)', outline: 'none', fontSize: '0.85rem'
            }}
          />
        </div>

        {filteredContacts.length === 0 ? (
          <div className="glass" style={{ padding: '2rem', textAlign: 'center', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)' }}>
            <MessageSquare size={32} style={{ marginBottom: '1rem', opacity: 0.2 }} />
            <p style={{ fontSize: '0.875rem' }}>No users found.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto', flex: 1 }}>
            {filteredContacts.map(contact => (
              <button 
                key={contact.id}
                onClick={() => {
                  setSelectedUser(contact);
                  setContacts(prev => prev.map(c => 
                    c.id === contact.id ? { ...c, unread_count: 0 } : c
                  ));
                }}
                style={{ 
                  display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', borderRadius: 'var(--radius-md)',
                  background: selectedUser?.id === contact.id ? 'var(--accent)' : 'white',
                  border: '1px solid var(--accent)', textAlign: 'left', cursor: 'pointer', transition: 'var(--transition)'
                }}
              >
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-offset)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={20} color="var(--primary)" />
                </div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{contact.full_name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{contact.role}</div>
                </div>
                {contact.unread_count > 0 && (
                  <div style={{ 
                    background: '#ef4444', color: 'white', minWidth: '20px', height: '20px', 
                    borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7rem', fontWeight: 700, padding: '0 6px'
                  }}>
                    {contact.unread_count}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Chat Window */}
      <div style={{ flex: 1 }}>
        {selectedUser ? (
          <Chat receiverId={selectedUser.id} />
        ) : (
          <div className="glass" style={{ height: '600px', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            <MessageSquare size={64} style={{ marginBottom: '1.5rem', opacity: 0.1 }} />
            <h3 style={{ marginBottom: '0.5rem' }}>Select a conversation</h3>
            <p>Choose a contact from the left to start chatting.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MessagesView;
