"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useFormik } from "formik";
import * as Yup from "yup";

export default function AddUser() {
  const router = useRouter();

  // 🔥 VALIDATION SCHEMA
const validationSchema = Yup.object({
  name: Yup.string()
    .matches(/^[A-Za-z ]+$/, "Only alphabets allowed ")
    .max(30, "Maximum 30 characters allowed")
    .required("Name is required"),

  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),

  role: Yup.string().required("Role is required"),
});

  // 🔥 FORMIK SETUP
  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      role: "User",
    },
    validationSchema,

    onSubmit: async (values, { setSubmitting }) => {
      try {
        const res = await fetch("/api/users", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(values),
        });

        if (!res.ok) throw new Error();

        toast.success("User added successfully 🎉");

        setTimeout(() => {
          router.push("/");
        }, 2000);

      } catch (error) {
        toast.error("Something went wrong ❌");
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-blue-100 to-purple-200">
      
      <form
        onSubmit={formik.handleSubmit}
        className="bg-white p-8 shadow-2xl rounded-2xl w-96 border"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          ➕ Add User
        </h2>

        {/* NAME */}
        <input
          name="name"
          placeholder="Name"
          value={formik.values.name}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className="w-full border p-3 mb-1 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
        />
        {formik.touched.name && formik.errors.name && (
          <p className="text-red-500 text-sm mb-3">
            {formik.errors.name}
          </p>
        )}

        {/* EMAIL */}
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={formik.values.email}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className="w-full border p-3 mb-1 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
        />
        {formik.touched.email && formik.errors.email && (
          <p className="text-red-500 text-sm mb-3">
            {formik.errors.email}
          </p>
        )}

        {/* ROLE */}
        <select
          name="role"
          value={formik.values.role}
          onChange={formik.handleChange}
          className="w-full border p-3 mb-4 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
        >
          <option>User</option>
          <option>Admin</option>
        </select>

        {/* BUTTON */}
        <button
          type="submit"
          disabled={formik.isSubmitting}
          className="bg-blue-600 hover:bg-blue-700 transition text-white w-full py-3 rounded-xl shadow-md disabled:opacity-50"
        >
          {formik.isSubmitting ? "Adding..." : "Submit"}
        </button>
      </form>
    </div>
  );
}