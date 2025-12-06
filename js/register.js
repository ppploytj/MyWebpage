window.onload = function() {
    document.getElementById("myRegister").onsubmit = async function(e) {
        e.preventDefault();
        const form = e.target;

        const userData = {
            email: form.email.value,
            username: form.username.value,
            password: form.password.value
        };

        const res = await fetch('/api/user/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        const result = await res.json();

        if (result.success) {
            alert("Register success!");
            window.location.href = "index.html";
        } else {
            alert("Error: " + result.message);
        }
    };
};
