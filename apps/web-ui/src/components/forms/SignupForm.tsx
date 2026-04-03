import { ChangeEvent, useEffect, useState } from "react"
import { useDebounce } from "../../hooks/useDebounce";

export const SignUpForm = () => {
    const[searchTerm, setSearchTerm] = useState<string>("");
    const debouncedSearch = useDebounce(searchTerm, 450);
    useEffect(()=>{
        console.log("now using the ebounced Value = ", debouncedSearch, "+ for searchTerm = ", searchTerm);
    }, [debouncedSearch]);
    const handleChange=(e: ChangeEvent<HTMLInputElement>)=>{
        setSearchTerm(e.target.value)
    }
    return(<>
    <form>
        <input type="text" onChange={handleChange}/>
    </form>
    </>)
}