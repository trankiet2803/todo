const newTodoEl = document.querySelector('.new-todo')
const todoListEl = document.querySelector('.todo-list')

const mainSectionEl = document.querySelector('.main-section')
const footerEl = document.querySelector('.todo-footer')
const countDisplayEl = document.getElementById('count')
const filterAllBtn = document.getElementById('filter-all')
const filterActiveBtn = document.getElementById('filter-active')
const filterCompletedBtn = document.getElementById('filter-completed')
const clearCompletedBtn = document.querySelector('.clear-completed')
const API = "https://6a0db14a769682b8ee76b757.mockapi.io/api/v1/todos"
const loadingSrceen = document.querySelector('.loading')

let filterState = "all"

newTodoEl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && newTodoEl.value.trim() !== "") {
        const newTask = {
            id: Date.now(),
            title: newTodoEl.value,
            isDone: false,
            userId: localStorage.getItem('currentUserId')
        };
        createTodo(newTask);
        newTodoEl.value = "";
    }
});

function saveToStorage() {
    localStorage.setItem('myTodoList', JSON.stringify(todos));
}

function readFromStorage() {
    return JSON.parse(localStorage.getItem('myTodoList')) || []
}


filterAllBtn.addEventListener("click", () => {
    filterActiveBtn.classList.remove("selected")
    filterCompletedBtn.classList.remove("selected")
    filterAllBtn.classList.add("selected")
    filterState = "all"
    readAndRender()
})

filterActiveBtn.addEventListener("click", () => {
    filterActiveBtn.classList.add("selected")
    filterCompletedBtn.classList.remove("selected")
    filterAllBtn.classList.remove("selected")

    filterState = "active"

    readAndRender(false)
})

filterCompletedBtn.addEventListener("click", () => {
    filterActiveBtn.classList.remove("selected")
    filterCompletedBtn.classList.add("selected")
    filterAllBtn.classList.remove("selected")

    filterState = "completed"

    readAndRender(true)
})

// đợi lệnh Click từ người dùng
clearCompletedBtn.addEventListener("click", () => {
    todos = todos.filter(todo => !todo.isDone) // giữ lại mấy cái chưa xong
    saveToStorage();
    readAndRender()
})

// 1 nguồn thông tin duy nhất ---> todos
// đọc (read)
// dữ liệu từ NGUỒN thông tin duy nhất đấy
// ghi (create / update / delete) dữ liệu từ NGUỒN thông tin duy nhất đấy
// CRUD: Create Read Update Delete

let newId = 4

let todos = [];

async function fetchTodosFromServer() {
  try {
        showLoading();
        // Lay ID cua nguoi dung dang login ra
        const currentUserId = localStorage.getItem('currentUserId');

        if (!currentUserId) {
            window.location.href = "todo_log.html";
            return;
        }

        // Lay dung viec cua nguoi dung vua dang nhap
        const response = await fetch(`${API}?userId=${currentUserId}`);

        todos = await response.json();

        readAndRender();
} catch (error){
    console.error("Lỗi khi lấy dữ liệu từ Server:",error)
} finally{
    hideLoading();
}

}

function getTodoById(id) {
    return todos.find(item => item.id == id)
}

function getTodoLeft() {
    let count = 0

    for (let i = 0; i < todos.length; i++) {
        if (!todos[i].isDone) count++
    }

    return count
}

// phải truyền newTodo theo dạng {id, title, isDone}
async function createTodo(newTodo) {
try {
    showLoading();

    const response = await fetch(API, {
        method : 'POST',
        headers:{ 
                'Content-Type': 'application/json'
            },
        body: JSON.stringify(newTodo)
    });

    const createdTodo = await response.json();

    todos = [...todos, createdTodo]
    readAndRender();
} catch (error) {
    console.error("Đã xảy ra lỗi khi thêm task:", error);
} finally{
    hideLoading();
}
}

async function updateTodo(id, dataUpdate) {
    try {
showLoading();

        const response = await fetch(`${API}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dataUpdate)
        });

        const updatedTodo = await response.json();

        todos = todos.map(todo => (todo.id == id ? updatedTodo : todo));

        readAndRender();
    } catch (error) {
        console.error("Đã xảy ra lỗi khi cập nhật task:", error)
    } finally{
    hideLoading();
}
}

async function deleteTodo(id) {
    try {
        showLoading();
        await fetch(`${API}/${id}`, { 
            method: 'DELETE' 
        });

        todos = todos.filter(todo => todo.id != id);
        
        readAndRender();
    } catch (error) {
        console.error("Lỗi khi xóa Todo:", error);
    } finally{
    hideLoading();
}
}

//  quy tắc đặt tên: handle + vật + động tác
function handleToggleCircleClick(id) {
    const foundTodo = getTodoById(id)
    updateTodo(id, { isDone: !foundTodo.isDone })
}

function clearPreviousRender() {
    todoListEl.replaceChildren()
}

// READ và render ra 
function readAndRender(filterIsDone) {
    clearPreviousRender()

    let filteredTodos = []

    if (filterIsDone == undefined) filteredTodos = todos
    else filteredTodos = todos.filter(item => item.isDone == filterIsDone)

    console.log(filteredTodos)


    const todoElements = filteredTodos.map(todoItem => {
        // div todo-item
        const todoDiv = document.createElement("div")
        todoDiv.classList = ["todo-item"]
        todoDiv.id = "todo-item-" + todoItem.id // "todo-item-1"
        if (todoItem.isDone) {
            todoDiv.classList.add("completed")
        }

        // div toggle-circle
        const toggleDiv = document.createElement("div")
        toggleDiv.classList = ["toggle-circle"]
        // toggle div click 
        toggleDiv.addEventListener("click", () => handleToggleCircleClick(todoItem.id))


        // label for title
        const label = document.createElement("label")
        label.innerText = todoItem.title

        // Update
        label.addEventListener("dblclick", () => {
            const inputEdit = document.createElement("input")
            inputEdit.classList.add("edit-input")
            inputEdit.value = todoItem.title

            todoDiv.replaceChild(inputEdit, label)
            inputEdit.focus()

            inputEdit.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    updateTodo(todoItem.id, { title: inputEdit.value })
                }
            })
            inputEdit.addEventListener("blur", () => readAndRender())
        })

        // Xóa
        const destroyBtn = document.createElement("button")
        destroyBtn.innerText = "×"
        destroyBtn.classList.add("destroy")
        destroyBtn.addEventListener("click", () => {
            deleteTodo(todoItem.id)
            readAndRender()
        })


        todoDiv.appendChild(toggleDiv)
        todoDiv.appendChild(label)
        todoDiv.appendChild(destroyBtn)

        return todoDiv
    })

    // đưa từng thẻ div trong array todoElements --> vào thẻ div todoListEl trên HTML
    todoElements.forEach(todoDiv => {
        todoListEl.appendChild(todoDiv)
    })

    // lấy todo left đê gán vào display
    countDisplayEl.innerText = getTodoLeft()
}



function showLoading(){
    if(loadingSrceen){
        loadingSrceen.classList.add('show-loading');
    }
}

function hideLoading(){
    if(loadingSrceen){
        loadingSrceen.classList.remove('show-loading');
    }
}

fetchTodosFromServer();

const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        // Xoa id trng local
        localStorage.removeItem('currentUserId');
        // dau user ve trang dang nhap
        window.location.href = "todo_log.html";
    });
}