import React, { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import assets from '../assets/assets'
import { AuthContext } from '../context/AuthContext'

const Profile = () => {

    const { authUser, updateProfile } = useContext(AuthContext)

    const [selectedImg, setSelectedImg] = useState(null)
    const [name, setName] = useState(authUser.fullName)
    const [bio, setBio] = useState(authUser.bio)
    const navigate = useNavigate()

    const handleSave = async (e) => {
        e.preventDefault()
        if (!selectedImg) {
            await updateProfile({ fullName: name, bio });
            navigate('/')
            return
        }

        const reader = new FileReader();
        reader.readAsDataURL(selectedImg)
        reader.onload = async () => {
            const base64Image = reader.result;
            await updateProfile({ profilePic: base64Image, fullName: name, bio })
            navigate('/')
        }

    }

    return (
        <div className='min-h-screen bg-cover bg-no-repeat bg-center flex items-center justify-center'>

            <div className='w-5/6 max-w-2xl bg-white/10 backdrop-blur-2xl text-gray-200 border border-gray-500 flex items-center justify-between max-sm:flex-col-reverse rounded-xl shadow-xl overflow-hidden'>

                {/* ========== LEFT FORM ========== */}
                <form onSubmit={handleSave} className='flex flex-col gap-5 p-8 flex-1'>

                    <h3 className='text-xl font-semibold'>Profile Details</h3>

                    {/* Upload Image */}
                    <label htmlFor='avatar' className='flex items-center gap-3 cursor-pointer'>
                        <input
                            onChange={(e) => setSelectedImg(e.target.files[0])}
                            type='file'
                            id='avatar'
                            accept='.png, .jpg, .jpeg'
                            hidden
                        />

                        <img
                            src={selectedImg ? URL.createObjectURL(selectedImg) : assets.avatar_icon}
                            alt='avatar-icon'
                            className={`w-12 h-12 object-cover ${selectedImg ? "rounded-full" : ""}`}
                        />

                        <span className='text-sm text-gray-300 hover:text-white'>
                            Upload profile image
                        </span>
                    </label>

                    {/* Name */}
                    <div className='flex flex-col gap-1'>
                        <label className='text-sm'>Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className='bg-white/20 border border-gray-500 outline-none p-3 rounded-md placeholder-gray-300'
                        />
                    </div>

                    {/* Bio */}
                    <div className='flex flex-col gap-1'>
                        <label className='text-sm'>Bio</label>
                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            rows="3"
                            className='bg-white/20 border border-gray-500 outline-none p-3 rounded-md placeholder-gray-300 resize-none'
                            placeholder='Write something about yourself...'
                        ></textarea>
                    </div>

                    {/* Buttons */}
                    <div className='flex gap-4 pt-2'>
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className='flex-1 py-3 bg-gray-600 hover:bg-gray-700 rounded-md transition'
                        >
                            Back
                        </button>

                        <button
                            type="submit"
                            className='flex-1 py-3 bg-gradient-to-r from-purple-400 to-violet-600 hover:opacity-90 text-white rounded-md transition'
                        >
                            Save
                        </button>
                    </div>

                </form>

                {/* ========== RIGHT SIDE IMAGE ========== */}
                <div className='flex items-center justify-center p-6'>
                    <img
                        src={authUser?.profilePic || assets.logo_icon}
                        alt="profile-bg"
                        className='w-48 h-48 object-cover rounded-lg shadow-lg'
                    />
                </div>

            </div>

        </div>
    )
}

export default Profile
