import { customAlphabet } from "nanoid";

// ユーザーと曲の ID。連番にせず、推測されにくいランダムな英数字にする（URL に出るので、番号を順に変えて見て回られないように）
const ID_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";
const ID_LENGTH = 12;

export const createId = customAlphabet(ID_ALPHABET, ID_LENGTH);
