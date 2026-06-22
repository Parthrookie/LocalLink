import Provider from "../models/Provider.js";

// Existing functions
export const registerProvider = async (req, res) => {
  try {
    const provider = await Provider.create(req.body);
    res.status(201).json(provider);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Old Method for ProviderListing
// export const getProviders = async (req, res) => {
//   try {
//     const providers = await Provider.find({
//       status: "approved",
//     });

//     res.json(providers);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// Admin functions
//Method End 



export const getProviders = async (req, res) => {
  try {
    const { category, location, search } = req.query;

    let query = {
      status: "approved",
    };

    if (category && category !== "All") {
      query.category = category;
    }

    if (location) {
      query.location = {
        $regex: location,
        $options: "i",
      };
    }

    if (search) {
      query.name = {
        $regex: search,
        $options: "i",
      };
    }

    const providers = await Provider.find(query);

    res.status(200).json(providers);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
export const getAllProviders = async (req, res) => {
  try {
    const providers = await Provider.find();

    res.json(providers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const approveProvider = async (req, res) => {
  try {
    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      { new: true }
    );

    res.json(provider);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const rejectProvider = async (req, res) => {
  try {
    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    );

    res.json(provider);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProviderById = async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        message: "Provider not found",
      });
    }

    res.status(200).json(provider);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};