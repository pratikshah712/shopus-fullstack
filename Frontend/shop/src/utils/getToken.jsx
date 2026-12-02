import cookie from "js-cookie"

function GetToken() {
    let Token = cookie.get("token")
    return Token;
}
export default GetToken