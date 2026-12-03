import Link from "next/link";

export default function Home() {
  return (
    <div>
      <h1>Zhenming Gao: A list of labs</h1>
      <ul>
        <li>
          <Link href="/labs/lab1">Lab1</Link>
        </li>
        <li>
          <Link href="/labs/lab2">Lab2</Link>
        </li>
        <li>
          <Link href="/labs/lab2/tailwind">Lab2 - Tailwind</Link>
        </li>
        <li>
          <Link href="/labs/lab3">Lab3 - JS/TS</Link>
        </li>
        <li>
          <Link href="/labs/lab4" id="wd-lab4-link">
            Lab4
          </Link>
        </li>
        <li>
          <Link href="/labs/lab5" id="wd-lab5-link">
            Lab5
          </Link>
        </li>
        <li>
          <Link href="/labs/lab6" id="wd-lab6-link">
            Lab6
          </Link>
        </li>
        <li>
          <Link href="https://github.com/notch1p/cs5610" id="wd-github">
            GitHub Repo
          </Link>
        </li>
        <li>
          <Link
            href="https://github.com/notch1p/cs5610-server"
            id="wd-webdev-server"
          >
            webdev-server
          </Link>
        </li>
        <li>
          <Link
            href="https://cs5610-server-qdhu.onrender.com"
            id="wd-webdev-server-deployed"
          >
            webdev-server deployed on Render
          </Link>
        </li>
      </ul>
    </div>
  );
}
