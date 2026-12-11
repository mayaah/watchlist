import { database } from "../firebase";

const db = database.ref("/movies");

const getAll = () => {
  return db;
};

const get = (key) => {
  return db.child(key);
};

const getRandom = () => {
  const dbSize = db.size;
  const randomIndex = Math.floor(Math.random() * db.size);
  return db[randomIndex];
};

const create = (data) => {
  return db.push(data);
};

const update = (key, data) => {
  return db.child(key).update(data);
};

const remove = (key) => {
  return db.child(key).remove();
};

const removeAll = () => {
  return db.remove();
};

export default {
  getAll,
  get,
  getRandom,
  create,
  update,
  remove,
  removeAll,
};