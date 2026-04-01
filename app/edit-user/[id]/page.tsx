"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import toast from "react-hot-toast";
import { useFormik } from "formik";
import * as Yup from "yup";

export default function EditUser() {
  const router = useRouter();
  const params = useParams();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [loading, setLoading] = useState(true);

  // 🔥 VALIDATION
  const validationSchema = Yup.object({
    name: Yup.string()
      .matches(
        /^[A-Za-z ]+$/,
        "Only alphabets allowed (no numbers or special characters)"
      )
      .max(30, "Maximum 30 characters allowed")
      .required("Name is required"),

    email: Yup.string()
      .email("Invalid email format")
      .required("Email is required"),

    role: Yup.string().required("Role is required"),
  });

  // 🔥 FORMIK
  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      role: "User",
    },
    validationSchema,
    enableReinitialize: true, // ✅ important for API data

    onSubmit: async (values, { setSubmitting }) => {
      try {
        const res = await fetch(`/api/users/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(values),
        });

        if (!res.ok) throw new Error();

        toast.success("User updated ✅");

        setTimeout(() => {
          router.push("/");
        }, 1500);

      } catch (error) {
        toast.error("Update failed ❌");
      } finally {
        setSubmitting(false);
      }
    },
  });

  // 🔥 FETCH USER
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(`/api/users/${id}`);
        const data = await res.json();

        if (!data) {
          toast.error("User not found");
          return;
        }

        formik.setValues({
          name: data.name || "",
          email: data.email || "",
          role: data.role || "User",
        });

      } catch (err) {
        toast.error("Failed to load user");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchUser();
  }, [id]);

  if (loading) {
    return (
      <p className="text-center mt-10 text-blue-500">
        Loading user...
      </p>
    );
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-green-100 to-blue-100">
      <form
        onSubmit={formik.handleSubmit}
        className="bg-white p-8 shadow-2xl rounded-2xl w-96"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">
          ✏️ Edit User
        </h2>

        {/* NAME */}
        <input
          name="name"
          value={formik.values.name}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder="Name"
          className="w-full border p-3 mb-1 rounded-lg"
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
          value={formik.values.email}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder="Email"
          className="w-full border p-3 mb-1 rounded-lg"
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
          className="w-full border p-3 mb-4 rounded-lg"
        >
          <option>User</option>
          <option>Admin</option>
        </select>

        {/* BUTTON */}
        <button
          type="submit"
          disabled={formik.isSubmitting}
          className="bg-green-600 hover:bg-green-700 text-white w-full py-3 rounded-xl disabled:opacity-50"
        >
          {formik.isSubmitting ? "Updating..." : "Update"}
        </button>
      </form>
    </div>
  );
}