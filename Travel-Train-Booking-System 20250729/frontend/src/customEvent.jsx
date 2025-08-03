class CustomeEvent {
  constructor() {
    this.events = {};
  }
  on(eventName, callback) {
    this.events[eventName] = callback;
    return this;
  }
  emit(eventName, data) {
    const cb = this.events[eventName];
    if (cb) {
      cb(data);
    }
    return this;
  }

  alert(msg) {
    this.emit("message", { message: msg });
  }
}

export default new CustomeEvent();
