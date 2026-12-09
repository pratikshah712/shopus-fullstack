import axios from "axios";
import GetToken from "./getToken";
import Logout from "./Logout";

let api = axios.create({
    // baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api",
    baseURL: import.meta.env.VITE_API_BASE_URL || "https://shopus-project.onrender.com"
})

api.interceptors.request.use((config) => {
    let token = GetToken()
    if (token) {
        config.headers.Authorization = `bearer ${token}`
    }

    return config;

})

api.interceptors.response.use(
    (response) => { return response },
    (error) => {
        if (error.response?.status === 401) {
            Logout()
        }
        return Promise.reject(error)
    }
)

export default api
