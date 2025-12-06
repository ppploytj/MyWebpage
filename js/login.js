window.onload = function () {
    document.getElementById("myLogin").onsubmit = async function (e) {
        e.preventDefault();

        const form = e.target;
        const email = form.email.value.trim();
        const password = form.password.value.trim();
        const errormsg = document.getElementById("errormsg");

        const res = await fetch('/api/user/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const result = await res.json();

        if (result.success) {
            // ไปหน้า home
            window.location.href = "/home.html";
        } else {
            errormsg.innerHTML = "Invalid email or password";
            errormsg.className = "error";
        }
    };
};