import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/apiClient";
import { useAuth } from "../context/AuthContext";

const ItemDetail = () => {
  const { id } = useParams();
  const { user } = useAuth(); // ✅ Get user info
  const [itemData, setItemData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await api.get(`/items/${id}`);
        setItemData(res.data);
      } catch (err) {
        console.error(" Error fetching item:", err);
        setErrorMsg(
          err.response?.data?.message ||
            "Failed to load item. Please check your authorization or network connection."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen text-blue-600 font-semibold text-lg">
        Loading item details...
      </div>
    );

  if (errorMsg)
    return (
      <div className="flex justify-center items-center h-screen text-red-500 font-semibold">
        {errorMsg}
      </div>
    );

  if (!itemData || !itemData.item)
    return (
      <div className="flex justify-center items-center h-screen text-red-500 font-semibold">
        Item not found.
      </div>
    );

  const { item, releaseHistory } = itemData;

  // ✅ Determine back link based on role
  const backLink =
    user?.role === "admin" || user?.role === "superadmin"
      ? "/admin-dashboard/items"
      : "/user-dashboard/items";

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl p-8"
      >
        {/* Navigation */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Item Details</h2>

          <Link
            to={backLink}
            className="inline-flex items-center text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-3 py-2 transition-colors ease-in-out duration-150"
          >
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 19l-7-7 7-7"
              ></path>
            </svg>
            Back to Items
          </Link>
        </div>

        {/* Item Core Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <p className="text-sm text-gray-500">Item Name</p>
            <h3 className="text-lg font-semibold text-gray-800">
              {item?.name || "N/A"}
            </h3>
          </div>

          <div>
            <p className="text-sm text-gray-500">Item Type</p>
            <h3 className="text-lg font-semibold text-gray-800">
              {item?.type || "N/A"}
            </h3>
          </div>

          <div>
            <p className="text-sm text-gray-500">Quantity</p>
            <h3
              className={`text-lg font-semibold ${
                item?.quantity <= 10 ? "text-red-500" : "text-green-600"
              }`}
            >
              {item?.quantity ?? "N/A"}
            </h3>
          </div>

          <div>
            <p className="text-sm text-gray-500">Status</p>
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                item?.currentStatus === "in"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {item?.currentStatus?.toUpperCase() || "N/A"}
            </span>
          </div>
        </div>

        {/* Description */}
        {item?.description && (
          <div className="mb-8">
            <p className="text-sm text-gray-500 mb-1">Description</p>
            <p className="text-gray-700 leading-relaxed">{item.description}</p>
          </div>
        )}

        {/* Added By */}
        <div className="mb-8">
          <p className="text-sm text-gray-500">Added By</p>
          <p className="text-gray-700 font-medium">
            {item?.addedBy?.name || "N/A"} ({item?.addedBy?.email || "N/A"})
          </p>
        </div>

        {/* Date Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div>
            <p className="text-sm text-gray-500">Date Added</p>
            <p className="text-gray-700">
              {item?.dateAdded
                ? new Date(item.dateAdded).toLocaleDateString()
                : "N/A"}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Last Updated</p>
            <p className="text-gray-700">
              {item?.updatedAt
                ? new Date(item.updatedAt).toLocaleString()
                : "N/A"}
            </p>
          </div>
        </div>

        {/* Release History */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            Release History
          </h3>
          {releaseHistory?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border border-gray-200 rounded-lg">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-2 text-sm font-medium text-gray-600">
                      Released To
                    </th>
                    <th className="px-4 py-2 text-sm font-medium text-gray-600">
                      Quantity
                    </th>
                    <th className="px-4 py-2 text-sm font-medium text-gray-600">
                      Released By
                    </th>
                    <th className="px-4 py-2 text-sm font-medium text-gray-600">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {releaseHistory.map((log) => (
                    <tr
                      key={log._id}
                      className="border-t hover:bg-gray-50 transition-all"
                    >
                      <td className="px-4 py-2">{log.releasedTo || "N/A"}</td>
                      <td className="px-4 py-2">{log.qtyReleased ?? "N/A"}</td>
                      <td className="px-4 py-2">
                        {log.releasedBy?.name || "N/A"}
                      </td>
                      <td className="px-4 py-2">
                        {log.createdAt
                          ? new Date(log.createdAt).toLocaleString()
                          : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">
              No release history found for this item.
            </p>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ItemDetail;
