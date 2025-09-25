import api from "./apiConfig";

export const paymentApi = {
  // Get payment status
  getPaymentStatus: async (paymentId) => {
    // Ensure we're sending the correct payment identifier
    if (!paymentId) {
      throw new Error("Payment ID is required");
    }

    console.log("🔍 Fetching payment status for:", paymentId);

    try {
      const response = await api.get(`/payments/status/${paymentId}`);
      console.log("✅ Payment status response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "❌ Payment status API error:",
        error.response?.status,
        error.response?.data
      );
      throw error;
    }
  },

  // Process refund (admin only)
  processRefund: async (paymentId, refundAmount, reason) => {
    const response = await api.post(`/payments/refund/${paymentId}`, {
      refundAmount,
      reason,
    });
    return response.data;
  },
};
