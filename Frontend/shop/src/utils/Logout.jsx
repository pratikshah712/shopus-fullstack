import cookie from "js-cookie"
import { useNavigate } from "react-router-dom"

function Logout() {
    try {

        cookie.remove("token", { path: "/" })
        cookie.remove("role", { path: "/" })
        window.sessionStorage.removeItem("shopus.codCheckoutAttempt")
        alert("Logout SuccessFul")
        window.location.href = "/"
    } catch (error) {
        console.log("error");

    }

}
export default Logout   