import React, { useEffect, useRef, useState } from "react";
import ApiHelper from "../ApiHelper";

const Chat = (props) => {
  const query = ApiHelper.getQuery();
  const currentUserInfo = ApiHelper.userInfo;
  // console.log('--currentUserInfo:--'+JSON.stringify(currentUserInfo))
  const [msg, setMsg] = useState("");
  const [lineInfo, setLineInfo] = useState({});
  const [users, setUsers] = useState([]);
  const [lineList, setLineList] = useState([]);
  const [replyUser, setReplyUser] = useState(undefined);
  const isAdmin = currentUserInfo.role == 1;
  const [replyLineInfo, setReplyLineInfo] = useState(undefined);
  const [messageList, setMessageList] = useState([]);
  const inputRef = useRef(null);

  useEffect(() => {
    initChat();
  }, []);

  const initChat = async () => {
    let data = { cmd: "getLineInfo", data: { line_id: query.id } };
    await ApiHelper.chat.send(data);
    if (currentUserInfo.role == 1) {
      data = { cmd: "getUserList", data: { line_id: query.id } };
      await ApiHelper.chat.send(data);
    } else {
      data = { cmd: "getLineList", data: { user_id: currentUserInfo.id } };
      await ApiHelper.chat.send(data);
    }
    ApiHelper.chat.onMessage = (e) => {
      const { cmd, data } = e;
      let tmp;
      switch (cmd) {
        case "reply":
          setMessageList((pre) => [...pre, data]);
          break;
        case "getLineInfo":
          setLineInfo(data);
          break;
        case "getUserList":
          setUsers(data);
          break;
        case "getLineList":
          setLineList(data);
          tmp = data.find((p) => p.id == query.id);
          if (tmp) {
            handleReplyLine(tmp);
          }
          break;
        case "getLineMessage":
          setMessageList((pre) => [...pre, ...data]);
          break;
        case "getReplyMessage":
          setMessageList((pre) => [...pre, ...data]);

          break;
      }
    };
  };

  useEffect(() => {
    const ele = document.getElementById("message-list");
    if (!ele) {
      return;
    }
    ele.scrollTop = ele.scrollHeight + 100;
  }, [messageList]);

  const handleSendMessage = () => {
    if (isAdmin) {
      const data = { cmd: "reply", data: { message: msg, line_id: query.id, reply_user_id: replyUser.id } };
      ApiHelper.chat.send(data);
    } else {
      const data = { cmd: "reply", data: { message: msg, line_id: replyLineInfo.id } };
      ApiHelper.chat.send(data);
    }
    setMsg("");
    inputRef.current.focus();
  };

  const handleReplyUser = (userInfo) => {
    setReplyUser(userInfo);
    setMessageList([]);
    const data = { cmd: "getReplyMessage", data: { user_id: userInfo.id, line_id: query.id } };
    ApiHelper.chat.send(data);
  };

  const handleReplyLine = (lineInfo) => {
    setReplyLineInfo(lineInfo);
    setMessageList([]);
    const data = { cmd: "getLineMessage", data: { line_id: lineInfo.id } };
    ApiHelper.chat.send(data);
  };

  const isReply = (isMsg) => {
    const { role } = currentUserInfo;
    if (role == 1) {
      if (isMsg) {
        return replyUser && replyUser.id && !!msg;
      }
      return replyUser && replyUser.id;
    }
    if (isMsg) {
      return !!msg;
    }
    return true;
  };

  return (
    <div className="flex flex-1 h-full min-w-[600px] overflow-auto">
      <div className="w-[200px] border-r border-gray-200">
        {isAdmin ? (
          <>
            {lineInfo && (
              <div className="px-2 py-5">
                <div className="text-xl font-bold">{lineInfo.name}</div>
                <div className="pt-2">
                  {lineInfo.from} - {lineInfo.to}
                </div>
              </div>
            )}
            {users && (
              <div className=" border-t border-sky-300 pb-3">
                {users &&
                  users.map((p, index) => {
                    return (
                      <div
                        key={index}
                        onClick={() => handleReplyUser(p)}
                        className={["cursor-pointer hover:bg-gray-100 p-2", replyUser && replyUser.id == p.id ? "bg-gray-100" : ""].join(" ")}
                      >
                        {p.username}
                      </div>
                    );
                  })}
              </div>
            )}
          </>
        ) : (
          <>
            {lineList &&
              lineList.map((p, index) => {
                return (
                  <div
                    key={index}
                    onClick={() => handleReplyLine(p)}
                    className={[
                      "cursor-pointer hover:bg-gray-100px-2 px-2 py-5 border-t border-sky-300 hover:bg-gray-100 ",
                      replyLineInfo && replyLineInfo.id == p.id ? "bg-gray-100" : "",
                    ].join(" ")}
                  >
                    <div className="text-xl font-bold">{p.name}</div>
                    <div className="pt-2">
                      {p.from} - {p.to}
                    </div>
                  </div>
                );
              })}
          </>
        )}
      </div>
      <div className="flex-1 flex flex-col h-full ">
        <div id="message-list" className=" flex-1 p-5 overflow-auto border border-gray-200">
          {isAdmin ? (
            <>
              {messageList &&
                messageList.map((p, index) => {
                  return p.user_id == currentUserInfo.id ? (
                    <div className="flex mb-1" key={index}>
                      <div className="flex-1"></div>
                      <div className="bg-gray-100 rounded p-2">{p.message}</div>
                      <div className="ml-3 p-2">{p.user_info.username}</div>
                    </div>
                  ) : (
                    <div key={index}>
                      <div className="flex mb-1">
                        <div className="mr-3 p-2">{p.user_info.username}</div>
                        <div className="bg-gray-100 rounded p-2">{p.message}</div>
                        <div className="flex-1"></div>
                      </div>
                    </div>
                  );
                })}
            </>
          ) : (
            <div>
              {messageList &&
                messageList.map((p, index) => {
                  return p.user_id == currentUserInfo.id ? (
                    <div className="flex mb-1" key={index}>
                      <div className="flex-1"></div>
                      <div className="bg-gray-100 rounded p-2">{p.message}</div>
                      <div className="ml-3 p-2">{p.user_info.username}</div>
                    </div>
                  ) : (
                    <div key={index}>
                      <div className="flex mb-1">
                        <div className="mr-3 p-2">{p.user_info.username}</div>
                        <div className="bg-gray-100 rounded p-2">{p.message}</div>
                        <div className="flex-1"></div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
        <div className="flex w-full items-center">
          <div className="flex-1">
            <input
              value={msg}
              ref={inputRef}
              maxLength={100}
              disabled={!isReply(false)}
              onChange={(e) => setMsg(e.target.value)}
              className="w-full border border-gray-300 rounded py-2 px-5"
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder={isAdmin ? (replyUser ? `Reply ${replyUser?.username}` : "Please select user") : replyLineInfo ? `Reply ${replyLineInfo.name}` : "Please select line"}
            />
          </div>
          <div>
            <button disabled={!isReply(true)} onClick={() => handleSendMessage()}>
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
