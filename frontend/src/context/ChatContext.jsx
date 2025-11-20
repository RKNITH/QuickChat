import { createContext, useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import toast from "react-hot-toast";

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
    const [messages, setMessages] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [unseenMessages, setUnseenMessages] = useState({});

    const { socket, axios } = useContext(AuthContext);

    const getUsers = async () => {
        try {
            const { data } = await axios.get("/api/messages/users");

            if (data.success) {
                setUsers(data.users);
                setUnseenMessages(data.unseenMessages || {});
            }
        } catch (error) {
            console.error(error);
        }
    };

    const getMessages = async (userId) => {
        try {
            const { data } = await axios.get(`/api/messages/${userId}`);

            if (data.success) {
                setMessages(data.messages || []);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    const sendMessage = async (messageData) => {
        if (!selectedUser) return;

        try {
            const { data } = await axios.post(
                `/api/messages/send/${selectedUser._id}`,
                messageData
            );

            if (data.success) {
                setMessages(prev => [...prev, data.newMessage]);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    // SOCKET LISTENER
    useEffect(() => {
        if (!socket) return;

        const receiveMessage = (newMessage) => {
            if (!newMessage) return;

            if (selectedUser && newMessage.senderId === selectedUser._id) {
                newMessage.seen = true;
                setMessages(prev => [...prev, newMessage]);

                axios.put(`/api/messages/mark/${newMessage._id}`);
            } else {
                setUnseenMessages(prev => ({
                    ...prev,
                    [newMessage.senderId]:
                        prev[newMessage.senderId] ? prev[newMessage.senderId] + 1 : 1,
                }));
            }
        };

        socket.on("newMessage", receiveMessage);

        return () => {
            socket.off("newMessage", receiveMessage);
        };
    }, [socket, selectedUser]);

    return (
        <ChatContext.Provider
            value={{
                messages,
                users,
                selectedUser,
                unseenMessages,
                setUnseenMessages,
                setSelectedUser,
                getUsers,
                getMessages,
                sendMessage,
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};
