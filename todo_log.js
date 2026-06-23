const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const loadingScreen = document.querySelector('.loading');

const USER_API = "https://6a0db14a769682b8ee76b757.mockapi.io/api/v1/users";

function showLoading() { if (loadingScreen) loadingScreen.classList.add('show-loading'); }
function hideLoading() { if (loadingScreen) loadingScreen.classList.remove('show-loading'); }

// SIGN UP
registerBtn.addEventListener('click', async () => {
    const userValue = usernameInput.value.trim();
    const passValue = passwordInput.value.trim();

    if (userValue === "" || passValue === "") {
        alert("Vui lòng điền đầy đủ tài khoản và mật khẩu!");
        return;
    }

    try {
        showLoading();
        
        // Dung GET de check xem ten tk &mk da co nguoi dang ky hay chua
        const checkResponse = await fetch(`${USER_API}?username=${userValue}`);
        const existingUsers = await checkResponse.json();

        if (existingUsers.length > 0) {
            alert("Tài khoản này đã tồn tại! Vui lòng chọn tên khác.");
            return;
        }

        // tao tai khoan moi bang POST
        const newUser = { username: userValue, password: passValue };
        await fetch(USER_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUser)
        });

        alert("Đăng ký thành công! Giờ bạn có thể bấm Đăng nhập.");
    } catch (error) {
        console.error("Lỗi đăng ký:", error);
    } finally {
        hideLoading();
    }
});

// LOGIN
loginBtn.addEventListener('click', async () => {
    const userValue = usernameInput.value.trim();
    const passValue = passwordInput.value.trim();

    try {
        showLoading();

        // GET len server de lay account va password trung khop
        const response = await fetch(`${USER_API}?username=${userValue}&password=${passValue}`);
        const matchedUsers = await response.json();

        if (matchedUsers.length > 0) {
            const loggedInUser = matchedUsers[0];

            // luu id cua nguoi vua dang nhap vao localStorage
            localStorage.setItem('currentUserId', loggedInUser.id);

            alert("Đăng nhập thành công!");
            // Chuyen sang giao dien chinh
            window.location.href = "todo.html";
        } else {
            alert("Sai tài khoản hoặc mật khẩu!");
        }
    } catch (error) {
        console.error("Lỗi đăng nhập:", error);
    } finally {
        hideLoading();
    }
});