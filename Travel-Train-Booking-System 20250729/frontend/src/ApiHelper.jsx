import customEvent from "./customEvent";
import ChatHelper from "./chatHelper";

const ApiHost = "http://127.0.0.1:54321";

class ApiHelper {
  constructor() {
    this.navigate = "";
    this.CE = customEvent; 
    this.chat = ChatHelper;
  }
  initFunction(obj) {
    Object.keys(obj).forEach((field) => {
      this[field] = obj[field];
    });
  }
  async api(url, { method, data, params }) {
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };

    const token = this.token;
    if (token) {
      headers["token"] = token;
    }

    const res = await fetch(`${ApiHost}${url}`, {
      method,
      headers,
      params,
      body: JSON.stringify(data),
    });

    const { status } = res;
    const body = await res.json();
    if (status !== 200) {
      if (status == 401) {
        this.logout();
        this.toPage("/login");
        this.CE.alert("Please login");
        return;
      }
      this.CE.alert(body.message || res.message);
      throw new Error(body.message || res.message);
    }
    return body.data || body;
  }

  async post(url, data) {
    return this.api(url, { method: "POST", data });
  }
  async get(url) {
    return this.api(url, { method: "GET" });
  }
  async put(url, data) {
    return this.api(url, { method: "PUT", data });
  }
  async delete(url) {
    return this.api(url, { method: "DELETE" });
  }

  getValue(key) {
    const value = localStorage.getItem(key);
    if (!value) {
      return "";
    }
    try {
      return JSON.parse(value);
    } catch (ex) {
      console.log("error", ex);
      return null;
    }
  }
  setValue(key, value) {
    if ([null, undefined].includes(key)) {
      return;
    }
    if (value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  }
  get token() {
    return this.getValue("token");
  }
  set token(value) {
    this.setValue("token", value);
  }

  get userInfo() {
    return this.getValue("UserInfo") || {};
  }
  set userInfo(value) {
    this.setValue("UserInfo", value);
  }

  logout() {
    try {
      this.token = "";
      this.userInfo = {};
      localStorage.clear();
      this.toPage("/");
      this.CE.emit("logout");
    } catch (ex) {
      console.log("error", ex);
    }
  }

  toPage(path) {
    try {
      // const navigate = useNavigate();
      if (typeof this.navigate == "function") {
        console.log("to page", path);
        this.navigate(path);
      }
    } catch (ex) {
      console.log("error", ex);
    }
  }
  back() {
    this.toPage(-1);
  }

  getQuery(url = location.href) {
    const query = {};
    const queryString = url.split("?")[1];
    if (!queryString) {
      return query;
    }

    queryString.split("&").forEach((item) => {
      const [key, value] = item.split("=");
      query[key] = value;
    });
    return query;
  }
}

export default new ApiHelper();
