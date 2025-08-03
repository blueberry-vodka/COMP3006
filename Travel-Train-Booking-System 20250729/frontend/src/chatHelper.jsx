import ApiHelper from "./ApiHelper";

const ApiHost = "127.0.0.1:54321";
class ChatHelper {
  constructor() {
    //
    // console.log("chat constructor");
    this.connect();
  }

  connect(cb) {
    const token = JSON.parse(localStorage.getItem("token"));

    this.client = new WebSocket(`ws://${ApiHost}?token=${token}`, null, { headers: { token } });
    this.client.onmessage = (e) => {
      // console.log("chat onmessage", e);
      if (this.onMessage) {
        this.onMessage(JSON.parse(e.data));
      }
    };
    this.client.onopen = (e) => {
      if (this.onOpen) {
        this.onOpen(e);
      }
      if (cb && typeof cb === "function") {
        cb();
      }
    };
    this.client.onclose = (e) => {
      if (this.onClose) {
        this.onClose(e);
      }
    };
  }

  close() {
    console.log("chat close");
  }
  async send(data) {
    const message = JSON.stringify(data);
    console.log("chat send", message);
    if (this.client) {
      if (this.client.readyState == this.client.OPEN) {
        this.client.send(message);
        return Promise.resolve();
      } else {
        try {
          this.client = null;
        } catch (ex) {
          console.log("error", ex);
        }

        return new Promise((resolve, reject) => {
          this.connect(() => {
            this.client.send(message);
            resolve();
          });
        });
      }
    }

    return new Promise((resolve, reject) => {
      this.connect(() => {
        this.client.send(message);
        resolve();
      });
    });
  }
}

export default new ChatHelper();
