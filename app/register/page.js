'use client'
import { useState } from "react"
import {useRouter} from "next/navigation"
import { registerUser } from "@/services/auth"

export default function RegisterPage(){
    const[name, setName]=useState('');
    const[email, setEmail]=useState('');
    const[password, setPassword]=useState('');
    const[confirmpassword, setConfirmPassword]=useState('');
    const[error, setError]=useState('');
    const[loading, setLoading]=useState(false);
    const[succes, setSucces]=useState(false);

    const router=useRouter();

    const handleSubmit=async(e)=>{
        e.preventDefault();
        setError('')
        if (password!== confirmpassword) {
            setError('password do not match')
            return
    }
    if(password.length<8){
         setError('password must be atleast 8 character')
            return
    }
    setLoading(true)
    const result=await registerUser (email, password, name)
    if(result.success){
        setSucces(true);
        setTimeout(() => {
           router.push("/") ;
        }, 2000);
    }
    else{
        setError(result.error)
    }
    setLoading(false)
    };

    if (succes){
        return(
            <div style={{ textAlign:'center'}}>
                <h2>Registration succesful</h2>
                <p>Redirecting to home...</p>
            </div>
        )
    }
    return(
        <div style={{ textAlign:'center', backgroundColor:'#0f172a', color:'white', minHeight: '100vh', padding: '20px'}}>
            <h2>Register New User</h2>
            <form onSubmit={handleSubmit}> 
            <label>name:</label>
            <input type="text"
             value={name} 
             onChange={(e)=>setName(e.target.value)}
             required style={{width: '100%', 
                padding: '8px', 
                border: '1px solid #38bdf8',           
                borderRadius: '6px'
                }}
             />
            
             <label>email:</label>
            <input type="text"
             value={email} 
             onChange={(e)=>setEmail(e.target.value)}
             required style={{width: '100%', 
                padding: '8px', 
                border: '1px solid #38bdf8',           
                borderRadius: '6px'
                }}
             />

              <label>password:</label>
            <input type="password"
             value={password} 
             onChange={(e)=>setPassword(e.target.value)}
             required style={{width: '100%', 
                padding: '8px', 
                border: '1px solid #38bdf8',           
                borderRadius: '6px'
                }}
             />

              <label>Confirm Password:</label>
            <input type="password"
             value={confirmpassword} 
             onChange={(e)=>setConfirmPassword(e.target.value)}
             required style={{width: '100%', 
                padding: '8px', 
                border: '1px solid #38bdf8',           
                borderRadius: '6px'
                }}
             />

             {error && (
                <div>
                    {error}
                </div>
             )}
             <button type="submit"
             disabled={loading}
             style={{width: '100%', padding: '10px', backgroundColor: loading ? 'white' : 'green' }}
             >
                {loading ? 'Registering...' : 'Register'}
             </button>
            </form>
            <p>Already have an account?</p>
            <a href="/login">login</a>

        </div>
    )
}