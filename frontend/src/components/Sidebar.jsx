import React, { useContext, useEffect, useState } from 'react'
import assets, { userDummyData } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { ChatContext } from '../context/ChatContext'


const Sidebar = () => {

    const { getUsers, users, selectedUser, setSelectedUser, unseenMessages, setUnseenMessages } = useContext(ChatContext)
    const { logout, onlineUsers } = useContext(AuthContext)

    const [input, setInput] = useState(false)

    const navigate = useNavigate()

    const filterdUsers = input ? users.filter((user) => user.fullName.toLowerCase().includes(input.toLowerCase())) : users;


    useEffect(() => {
        getUsers()
    }, [onlineUsers])




    return (
        <div className={`bg-[#8185B2]/10 h-full p-5 rounded-r-xl overflow-y-scroll text-white ${selectedUser ? 'max-md:hidden' : ''}`}>

            {/* Header */}
            <div className="pb-5">

                {/*  */}
                <div className="flex justify-between items-center">

                    {/* Logo */}
                    <img src={assets.logo} alt="logo" className="max-w-40" />

                    {/* Menu Dropdown */}
                    <div className="relative py-2 group">

                        {/* Menu Icon */}
                        <img
                            src={assets.menu_icon}
                            alt="menu"
                            className="max-h-5 cursor-pointer"
                        />

                        {/* DROPDOWN */}
                        <div className="absolute top-7 right-0 z-20 w-32 p-5 rounded-md bg-[#282142] border border-gray-600 text-gray-100 hidden group-hover:block">

                            <p
                                onClick={() => navigate('/profile')}
                                className="cursor-pointer text-sm hover:text-gray-400"
                            >
                                Edit Profile
                            </p>

                            <hr className="my-2 border-t border-gray-500" />

                            <p onClick={() => logout()} className="cursor-pointer text-sm hover:text-gray-400">Logout</p>
                        </div>
                    </div>

                </div>

                {/*  */}
                <div className='bg-[#282142] rounded-full flex items-center gap-2 py-3 px-4 mt-5'>
                    <img src={assets.search_icon} alt='search' className='w-3' />
                    <input
                        onChange={(e) => setInput(e.target.value)}
                        type='text'
                        placeholder='search user...'
                        className='bg-transparent border-none outline-none text-white text-sm placeholder-[#c8c8c8] flex-1 '
                    />
                </div>
            </div>

            {/*  */}
            <div className='flex flex-col'>
                {
                    filterdUsers.map((user, index) => (
                        <div
                            key={index}
                            onClick={() => { setSelectedUser(user); setUnseenMessages(prev => ({ ...prev, [user._id]: 0 })) }}
                            className={`relative flex items-center gap-2 p-2 pl-4 rounded cursor-pointer max-sm:text-sm ${selectedUser?._id === user._id && 'bg-[#282142]/50'}`}>
                            <img
                                src={user?.profilePic || assets.avatar_icon}
                                alt='avatar'
                                className='w-[35px] aspect-[1/1] rounded-full'

                            />
                            <div className='flex flex-col leading-5'>
                                <p>{user?.fullName}</p>
                                {
                                    onlineUsers.includes(user._id) ?
                                        <span className='text-green-400 text-xs'>Online</span> :
                                        <span className='text-neutral-400 text-xs'>Offline</span>
                                }

                            </div>

                            {
                                unseenMessages[user._id] > 0 &&
                                <p className='absolute top-4 right-4 text-xs h-5 w-5 flex justify-center items-center rounded-full bg-violet-500/50'>{unseenMessages[user._id]}</p>
                            }

                        </div>
                    ))
                }

            </div>

        </div>
    )
}

export default Sidebar
