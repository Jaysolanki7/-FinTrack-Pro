import { setStore, getStore, clearStore } from "./Store.js";
const userKEY = "user";
const registeredUsersKEY = "registeredUsers";
const registeredUsersList = getStore(registeredUsersKEY) || [];
export function login(u) {
  let user = getStore(userKEY);
  if (user) {
    if (user.username === u.username && user.password === u.password) {
      return { message: "User Login success", isSuccess: true };
    }
    return { message: "Wrong Username or password!", isSuccess: false };
  }

  const foundUser = registeredUsersList.find(
    (ele) => ele.username === u.username && ele.password === u.password,
  );

  if (foundUser) {
    setStore(foundUser, userKEY);
    return { message: "User Login success", isSuccess: true };
  }

  return { message: "User Not Found", isSuccess: false };
}

export function register(user) {
  let isfound = false;
  registeredUsersList.forEach((ele) => {
    if (ele.username === user.username) {
      isfound = true;
    }
  });
  if (isfound) {
    return { message: "User Already registered!", isSuccess: false };
  }
  setStore({ ...user, currency: "$" }, userKEY);
  registeredUsersList.push({ ...user, currency: "$" });
  setStore(registeredUsersList, registeredUsersKEY);
  return { message: "User successfull registered", isSuccess: true };
}
