import React, { useContext, useEffect, useState } from 'react'
import assets from '../assets/assets'
import { ChatContext } from '../context/ChatContext'
import { AuthContext } from '../context/AuthContext'

const RightSidebar = () => {

    const { selectedUser, messages } = useContext(ChatContext)
    const { logout, onlineUsers } = useContext(AuthContext)

    const [msgImages, setMsgImages] = useState([])

    // SAFE & FIXED — no crash even if "msg" is undefined
    useEffect(() => {
        if (!Array.isArray(messages)) {
            setMsgImages([])
            return
        }

        const safeImages = messages
            .filter(msg => msg && msg.image) // avoid undefined msg
            .map(msg => msg.image)

        setMsgImages(safeImages)
    }, [messages])

    // ------------------------------------------
    // UI
    // ------------------------------------------
    return (
        selectedUser && (
            <div className={`bg-[#8185B2]/10 text-white w-full relative overflow-y-scroll ${selectedUser ? 'max-md:hidden' : ''}`}>

                {/* USER PROFILE */}
                <div className='pt-16 flex flex-col items-center gap-3 text-xs font-light'>
                    <img
                        src={selectedUser?.profilePic || assets.avatar_icon}
                        alt='profile'
                        className='w-20 h-20 rounded-full object-cover'
                    />

                    <div className='text-center'>
                        {onlineUsers.includes(selectedUser._id) && (
                            <p className='w-2 h-2 rounded-full bg-green-500 mx-auto'></p>
                        )}

                        <p className='text-xl font-semibold'>{selectedUser?.fullName}</p>
                        <p className='text-sm text-gray-300 mt-1'>{selectedUser?.bio}</p>
                    </div>
                </div>

                {/* MEDIA SECTION */}
                <hr className='border-[#ffffff50] my-4' />

                <div className='px-4'>
                    <p className='font-medium mb-2'>Media</p>

                    <div className='max-h-[200px] overflow-y-scroll grid grid-cols-2 gap-4 opacity-90'>
                        {msgImages.map((image, index) => (
                            <div
                                key={index}
                                onClick={() => window.open(image, "_blank")}
                                className='cursor-pointer rounded shadow-sm'
                            >
                                <img
                                    src={image}
                                    alt='media'
                                    className='w-full h-full rounded-md object-cover'
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* LOGOUT BUTTON */}
                <button
                    onClick={logout}
                    className='absolute bottom-5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-400 to-violet-600 text-white text-sm font-light py-2 px-20 rounded-full cursor-pointer'
                >
                    Logout
                </button>
            </div>
        )
    )
}

export default RightSidebar
