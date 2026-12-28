import { account, ID } from "@/lib/appwrite"
export async function registerUser(email, password, name) {
    try{
        console.log('registering user:', email)
        const user = await account.create(
            ID.unique(),
            email,
            password,
            name,
        );
        console.log("user created succesfulluy")
        await loginUser(email, password);
        return {succes: true, userId: user.$id}

    } catch (error) {
        console.log("registration error: ", error||error.message)
        return {
            succes: false,
            error:error.message||'registration failed.try different email'
        }
    } 
}

export async function loginUser(email, password) {
    try{
    console.log('login in', email)
    const session = await account.createEmailPasswordSession(email, password);
    console.log('session created', session.$id)
    const user =await account.get()
    console.log('login as', user.name, user.email)
    return {
        succes: true, 
        user: {
            id: user.$id,
            email: user.email,
            name: user.name
        }
    };
    }catch(error){
         console.log("login error: ", error||error.message)
        return {
            succes: false,
            error:error.message||'login failed.check email or password'
    }
    }
    }
export async function logOutUser(){
    try{
     await account.deleteSession('current');
       console.log("loged out succesfully")
       return {
        success: true
       }
    }catch(error){
     return{
        succes: false,
        error: error.message
     }
    }
}
export async function getCurrentUser(){
    try{
       const user=await account.get();
       console.log('current user',user.email)
    return{
        succes: true, 
        user: {
            id: user.$id,
            email: user.email,
            name: user.name,
    }
    }
    }catch{
    console.log('No user loged in')
    return{
        succes: false,
        error: "no user loged in"
    }
    }
    }
 export async function CheckOutStatus() {
    try {
    await account.get();
    return true;
    } catch (error) {
          return false
    }  
 }