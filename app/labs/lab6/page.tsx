"use client";
import { useState } from "react";
import { fetchDbStatus } from "./client";

export default function Lab6() {
  const [st, setSt] = useState("");
  return (
    <div id="wd-lab6">
      <h2>Connection</h2>
      <button
        className="rounded bg-blue-600 px-3 py-1 me-2 text-sm text-white"
        onClick={async () => {
          setSt(JSON.stringify(await fetchDbStatus(), null, 2));
        }}
      >
        Check connection status
      </button>
      <pre>{st}</pre>
      <h2>Todos</h2>
      <pre>
        post /lab6/todos == createTodo {"\n"}
        get /lab6/todos/:todoId == getTodo {"\n"}
        put /lab6/todos/:todoId == updateTodo {"\n"}
        delete /lab6/todos/:todoId == deleteTodo
      </pre>
      <h2>Users</h2>
      <pre>
        app.post(&quot;/api/users&quot;, createUser); {"\n"}
        app.get(&quot;/api/users/:userId&quot;, findUserById);{"\n"}
        app.get(&quot;/api/users&quot;, findAllUsers);{"\n"}
        app.post(&quot;/api/users/profile&quot;, profile);{"\n"}
        app.post(&quot;/api/users/signout&quot;, signout);{"\n"}
        app.put(&quot;/api/users/:userId&quot;, updateUser);{"\n"}
        app.post(&quot;/api/users/signup&quot;, signup);{"\n"}
        app.post(&quot;/api/users/signin&quot;, signin);{"\n"}
        app.get(&quot;/api/courses/:courseId/users&quot;, findUsersForCourse);
        {"\n"}
        app.delete(&quot;/api/users/:userId&quot;, async (req, res) =&gt;
        &lbrace;{"\n"}
        const status = await dao.deleteUser(req.params.userId);{"\n"}
        res.json(status);{"\n"}
        &rbrace;);
      </pre>
    </div>
  );
}
