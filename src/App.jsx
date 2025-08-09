import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";

function App() {
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [imageFile, setImageFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const midtransScriptUrl = "https://app.sandbox.midtrans.com/snap/snap.js";
    const clientKey = import.meta.env.VITE_MIDTRANS_CLIENT_KEY;

    let script = document.createElement("script");
    script.src = midtransScriptUrl;
    script.setAttribute("data-client-key", clientKey);
    script.async = true;

    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({ ...prevState, [name]: value }));
  };
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !imageFile) {
      alert("Harap isi semua field dan pilih gambar!");
      return;
    }
    setIsLoading(true);

    try {
      const fileName = `${Date.now()}-${imageFile.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("foto-sertifikat")
        .upload(fileName, imageFile);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("foto-sertifikat").getPublicUrl(fileName);

      console.log("Upload Foto Berhasil! URL:", publicUrl);

      console.log("Meminta token transaksi ke server...");

      const response = await supabase.functions.invoke(
        "create-midtrans-transaction",
        {
          body: {
            order_id: `CERT-${Date.now()}`,
            amount: 50000,
            customer_details: {
              first_name: formData.name,
              email: formData.email,
            },
            photo_url: publicUrl,
          },
        }
      );

      if (response.error) throw response.error;

      const { token } = response.data;
      console.log("Token Midtrans diterima:", token);

      window.snap.pay(token, {
        onSuccess: function (result) {
          console.log("Payment Success:", result);
          alert("Pembayaran sukses!");
        },
        onPending: function (result) {
          console.log("Payment Pending:", result);
          alert("Menunggu pembayaran Anda!");
        },
        onError: function (result) {
          console.log("Payment Error:", result);
          alert("Pembayaran gagal!");
        },
        onClose: function () {
          alert("Anda menutup popup sebelum menyelesaikan pembayaran");
        },
      });
    } catch (error) {
      console.error("Error selama proses:", error.message);
      alert(`Terjadi kesalahan: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="p-8 space-y-6 w-full max-w-lg bg-white rounded-xl shadow-lg">
        <h1 className="text-3xl font-bold text-center text-gray-800">
          Buat Sertifikat Online
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="name"
              className="block mb-2 text-sm font-medium text-gray-700"
            >
              Nama Lengkap (untuk Sertifikat)
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="px-3 py-2 w-full rounded-md border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="block mb-2 text-sm font-medium text-gray-700"
            >
              Alamat Email (untuk pengiriman)
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="px-3 py-2 w-full rounded-md border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label
              htmlFor="photo"
              className="block mb-2 text-sm font-medium text-gray-700"
            >
              Upload Foto Diri
            </label>
            <input
              type="file"
              id="photo"
              name="photo"
              accept="image/png, image/jpeg"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              required
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 w-full font-bold text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed"
            >
              {isLoading ? "Memproses..." : "Bayar Rp 50.000"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
