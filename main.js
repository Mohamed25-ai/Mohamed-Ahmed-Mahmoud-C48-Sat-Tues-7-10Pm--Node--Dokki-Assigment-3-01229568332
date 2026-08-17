const express = require("express");
const FS = require("node:fs");
const app = express();
app.listen(3000, () => {
  console.log("Server runnung");
});
let USERS_ID = 0;
function getUsersFromFile() {
  const existedUsers = FS.readFileSync("./users.json", { encoding: "utf8" });
  if (existedUsers) {
    const parsedData = JSON.parse(existedUsers);
    return parsedData;
  }
  return false;
}
function witeInFile(users) {
  FS.writeFileSync("./users.json", JSON.stringify(users));
}
function addUsersToFile(user) {
  let oldUsers = getUsersFromFile();
  if (!oldUsers) {
    oldUsers = [];
  }
  if (user) {
    oldUsers.push(structuredClone(user));
    let tempUsers = structuredClone([...oldUsers]);
    witeInFile(tempUsers);
    return true;
  }
  return false;
}
function deleteUserFromFile(userId) {
  let oldUsers = getUsersFromFile();
  if (oldUsers) {
    const currentUserIndex = oldUsers.findIndex((users) => users.id == userId);
    if (currentUserIndex != -1) {
      oldUsers.splice(currentUserIndex, 1);
      witeInFile(oldUsers);
      return true;
    }
    return false;
  }
  return false;
}
function checkIfEmailAddedBefore(user, forUpdate = false) {
  const existedUsers = getUsersFromFile();
  if (existedUsers) {
    if (forUpdate) {
      const isEmailExist = existedUsers.find(
        (users) => users.email == user.email && users.id != user.id,
      );
      if (isEmailExist) {
        return true;
      }
      return false;
    }
    const isEmailExist = existedUsers.find(
      (users) => users.email == user.email,
    );
    if (isEmailExist) {
      return true;
    }
    return false;
  }
  return false;
}
function updateUserData(user) {
  const existedUsers = getUsersFromFile();
  if (existedUsers) {
    const currentUser = JSON.parse(
      JSON.stringify(existedUsers.find((users) => users.id == user.id)),
    );
    if (currentUser) {
      if (user.name) {
        currentUser.name = user.name;
      } else {
        currentUser.name = currentUser.name;
      }
      if (user.age) {
        currentUser.age = user.age;
      } else {
        currentUser.age = currentUser.age;
      }
      if (user.email) {
        currentUser.email = user.email;
      } else {
        currentUser.email = currentUser.email;
      }
      deleteUserFromFile(user.id);
      addUsersToFile(currentUser);
      return true;
    }
    return false;
  }
  return false;
}

function getUserByUserId(userId) {
  const existedUsers = getUsersFromFile();
  if (existedUsers) {
    const existedUser = existedUsers.find((users) => users.id == userId);
    if (existedUser) {
      return existedUser;
    }
    return false;
  }
  return false;
}
function getUserByName(name) {
  const existedUsers = getUsersFromFile();
  if (existedUsers) {
    const existedUser = existedUsers.filter((users) => users.name == name);
    if (existedUser) {
      return existedUser;
    }
    return false;
  }
  return false;
}
function getAllUsers() {
  const existedUsers = getUsersFromFile();
  if (existedUsers) {
    return existedUsers;
  }
  return false;
}
function getUsersFilterByMinAge(minAge) {
  const existedUsers = getUsersFromFile();
  if (existedUsers) {
    const confirmedUsers = existedUsers.filter((users) => users.age >= minAge);
    if (confirmedUsers.length > 0) {
      return confirmedUsers;
    }
    return false;
  }
  return false;
}
/***************************************************************************/
app.delete(
  "/user/:id",
  (req, res, next) => {
    const userId = req.params.id;
    if (isNaN(Number(userId))) {
      return res.status(400).json({ message: "Please,Enter a valid user id" });
    }
    next();
  },
  (req, res) => {
    const isDeleted = deleteUserFromFile(Number(req.params.id));
    if (isDeleted) {
      return res.json({ message: "User deleted successfully" });
    }
    return res.status(400).json({
      message: "User Not exist",
    });
  },
);
app.get("/user", (req, res) => {
  const users = getAllUsers();
  if (users.length > 0) {
    res.json(users);
  }
  res.json([]);
});
app.get("/user/filter", (req, res, next) => {
  const query = req.query.minAge;
  if (query) {
    const filteredUsers = getUsersFilterByMinAge(Number(query));
    if (filteredUsers.length > 0) {
      return res.json(filteredUsers);
    }
    return res.status(400).json({ message: "no user found" });
  }
  return res.status(400).json({ message: "no user found" });
});
app.get("/user/getByName", (req, res) => {
  const name = req.query.name;
  if (name) {
    const filteredUsers = getUserByName(name);
    if (filteredUsers.length > 0) {
      return res.json(filteredUsers);
    }
    return res.status(400).json({ message: "User with this name not found" });
  }
  return res.status(400).json({ message: "User with this name not found" });
});
app.get("/user/:id", (req, res, next) => {
  const userId = req.params.id;
  if (isNaN(Number(userId))) {
    return res.status(400).json({ message: "Please,Enter a valid user id" });
  }
  const user = getUserByUserId(Number(userId));
  if (user) {
    return res.json(user);
  }
  return res.status(400).json({ message: "User not found" });
});

app.use(express.json());
app.post(
  "/addUser",
  (req, res, next) => {
    if (!req.body) {
      return res.status(400).json({ message: "you must add name,age,email" });
    } else {
      const { name, email, age } = req.body;
      if (!req.body.name || !req.body.email || !req.body.age) {
        return res.status(400).json({ message: "you must add name,age,email" });
      }
      const checkForEmail = checkIfEmailAddedBefore(req.body);
      if (checkForEmail) {
        return res.status(400).json({
          message: "Email already existed Please,Enter another one",
        });
      }
      next();
    }
  },
  (req, res) => {
    req.body.id = ++USERS_ID;
    addUsersToFile(req.body);
    res.json({ message: "User adeded successfully" });
  },
);
app.patch(
  "/user/:id",
  (req, res, next) => {
    const userId = req.params.id;
    if (isNaN(Number(userId))) {
      return res.status(400).json({ message: "Please,Enter a valid user id" });
    }
    req.body.id = Number(userId);
    if (!getUserByUserId(req.body.id)) {
      return res.status(400).json({
        message: "User Not exist",
      });
    }
    if (!req.body.email && !req.body.age && !req.body.name) {
      return res.status(400).json({
        message:
          "You must fill at least one field(email or age or name) to upadte it",
      });
    }
    if (req.body.email) {
      const isEmailExistsInAnotherUser = checkIfEmailAddedBefore(
        req.body,
        true,
      );
      if (isEmailExistsInAnotherUser) {
        return res.status(400).json({
          message: "This email is existed Please,enter a different email",
        });
      }
    }
    next();
  },
  (req, res) => {
    if (req.body.name || req.body.email || req.body.age) {
      const isUpdatedSuccessfully = updateUserData(req.body);
      if (isUpdatedSuccessfully) {
        return res.json({
          message: "User updated successfully",
        });
      }
      return res.status(400).json({
        message: "User not found",
      });
    }
  },
);

app.use((req, res) => {
  return res.status(400).json({
    message: "Invalid URL",
  });
});
