'use client';
import { useState, useEffect } from "react"
import { getCurrentUser, logOutUser } from "@/services/auth"
export default function Home(){
  const [user, setUser]=useState(null);
  const [loading, setLoading]=useState(true);
  useEffect(()=>{
    checkuser();
  }, []
);
const checkuser=async()=>{
  const result=await getCurrentUser();
  if (result.success){
    setUser(result.user)
  }
  setLoading(false)
}
const handleLogout = async()=>{
  await logOutUser();
  setUser(null)
}
return(
  <div style={{textAlign:'center'}}>
  
  {loading ? (
    <p>checking authentication...</p>
  ) : user ? (
    <div>
       <h1>Welcome To Hawaasummaa Social Media</h1>
      <h2>Loged in</h2>
      <p>Name: {user.name}</p>
      <p>Email: {user.email}</p>
      <p>User ID: {user.id}</p>
      <button onClick={handleLogout} style={{width:'100%', padding:'10px', backgroundColor: loading ? '#ccc':'#0070f3', color:'white'}}>

        Logout

      </button>
      <div style={{marginTop: '20px'}}>
        <a href="/posts" style={{color: 'green'}}>View Posts</a>

      </div>
    </div>
  ) : (
    <div>
      <h2>Not Loged IN</h2>
      <p>Please Login or registor to continue</p>
       <div style={{textAlign: 'center', backgroundColor: '#0f172a', color: 'white', minHeight: '100vh', padding: '20px'}}>

      <h3>Login</h3>
      <a href="/login" style={{color: 'green'}}>Login</a>

       <h3>REGISTER</h3>
      <a href="/register" style={{color: 'green'}}>signUp</a>
    </div>
    </div>
  )}
  </div>
)
}