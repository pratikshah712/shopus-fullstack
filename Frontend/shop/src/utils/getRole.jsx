import cookie from "js-cookie";

import React, { useState } from 'react'

function getRole() {
    let role = cookie.get("role")
    return role;
}

export default getRole
