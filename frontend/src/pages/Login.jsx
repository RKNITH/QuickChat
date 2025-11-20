import React, { useState, useContext } from 'react'
import { FiUser, FiMail, FiLock } from "react-icons/fi";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import assets from '../assets/assets'
import { AuthContext } from '../context/AuthContext';

const Login = () => {

    const [currentState, setCurrentState] = useState('Sign up')

    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [bio, setBio] = useState('')
    const [isDataSubmitted, setIsDataSubmitted] = useState(false)

    const [showPassword, setShowPassword] = useState(false)

    const toggleForm = () => {
        setCurrentState(prev => prev === 'Sign up' ? 'Login' : 'Sign up')
        setIsDataSubmitted(false)
    }


    // 
    const { login } = useContext(AuthContext)

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        if (currentState === 'Sign up' && !isDataSubmitted) {
            setIsDataSubmitted(true)
            return;
        }

        login(currentState === 'Sign up' ? 'signup' : 'login', { fullName, email, password })
    }


    return (
        <div className='min-h-screen bg-cover bg-center flex items-center justify-center gap-10 sm:justify-evenly max-sm:flex-col backdrop-blur-2xl'>

            {/* LEFT LOGO */}
            <img src={assets.logo_big} alt='logo' className='w-[min(30vw,250px)] drop-shadow-xl' />

            {/* RIGHT FORM */}
            <form onSubmit={onSubmitHandler} className='border-2 bg-white/10 backdrop-blur-xl text-white border-gray-500 p-6 flex flex-col gap-6 rounded-lg shadow-lg w-[320px] sm:w-[360px]'>

                <h2 className='font-medium text-2xl flex justify-between items-center'>
                    {currentState}
                    <img
                        src={assets.arrow_icon}
                        alt='arrow'
                        className='w-5 cursor-pointer rotate-180'
                        onClick={toggleForm}
                    />
                </h2>

                {/* STEP 1 (Email + Password + FullName Only for Sign Up) */}
                {!isDataSubmitted && (
                    <>
                        {/* FULL NAME (only for Sign up) */}
                        {currentState === "Sign up" && (
                            <div className="relative">
                                <FiUser className='absolute left-3 top-3 text-gray-300 text-lg' />
                                <input
                                    required
                                    type='text'
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder='Full Name'
                                    className='p-3 pl-10 w-full rounded-md bg-white/20 border border-gray-500 outline-none text-white placeholder-gray-300'
                                />
                            </div>
                        )}

                        {/* EMAIL */}
                        <div className="relative">
                            <FiMail className='absolute left-3 top-3 text-gray-300 text-lg' />
                            <input
                                required
                                type='email'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder='Email'
                                className='p-3 pl-10 w-full rounded-md bg-white/20 border border-gray-500 outline-none text-white placeholder-gray-300'
                            />
                        </div>

                        {/* PASSWORD */}
                        <div className='relative'>
                            <FiLock className='absolute left-3 top-3 text-gray-300 text-lg' />

                            <input
                                required
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder='Password'
                                className='p-3 pl-10 w-full rounded-md bg-white/20 border border-gray-500 outline-none text-white placeholder-gray-300'
                            />

                            <span
                                className='absolute right-3 top-3 cursor-pointer text-xl'
                                onClick={() => setShowPassword(prev => !prev)}
                            >
                                {showPassword ? (
                                    <AiOutlineEyeInvisible className='text-gray-200' />
                                ) : (
                                    <AiOutlineEye className='text-gray-200' />
                                )}
                            </span>
                        </div>

                        {/* CONTINUE BUTTON */}
                        {currentState === "Sign up" && (
                            <button
                                type="button"
                                onClick={() => setIsDataSubmitted(true)}
                                className='bg-gradient-to-r from-purple-400 to-violet-600 text-white py-3 rounded-full mt-2 hover:opacity-90 transition'
                            >
                                Continue
                            </button>
                        )}
                    </>
                )}

                {/* STEP 2 — BIO (only for Sign Up) */}
                {currentState === "Sign up" && isDataSubmitted && (
                    <div>
                        <textarea
                            required
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder='Write a short bio here...'
                            className='w-full p-3 h-28 rounded-md bg-white/20 border border-gray-500 outline-none text-white placeholder-gray-300 resize-none'
                        />
                    </div>
                )}

                {/* FINAL BUTTON (Login or Create Account) */}
                {(!isDataSubmitted || currentState === "Login") && (
                    <button
                        className='bg-gradient-to-r from-purple-400 to-violet-600 text-white py-3 rounded-full mt-2 hover:opacity-90 transition'
                        type="submit"
                    >
                        {currentState === "Sign up" ? "Create Account" : "Login"}
                    </button>
                )}

                {/* Back Button for Bio Step */}
                {currentState === "Sign up" && isDataSubmitted && (
                    <button
                        type="submit"
                        className='bg-gradient-to-r from-purple-400 to-violet-600 text-white py-3 rounded-full mt-2 hover:opacity-90 transition'
                    >
                        Create Account
                    </button>
                )}

                {/* SWITCH MODE */}
                <p className='text-center text-sm text-gray-200 mt-3'>
                    {currentState === "Sign up" ?
                        <>
                            Already have an account?{' '}
                            <span className='text-purple-300 cursor-pointer underline' onClick={toggleForm}>
                                Login
                            </span>
                        </>
                        :
                        <>
                            Don’t have an account?{' '}
                            <span className='text-purple-300 cursor-pointer underline' onClick={toggleForm}>
                                Sign up
                            </span>
                        </>
                    }
                </p>

            </form>
        </div>
    )
}

export default Login
