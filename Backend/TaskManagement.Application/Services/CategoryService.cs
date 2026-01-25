using AutoMapper;
using TaskManagement.Application.DTOs;
using TaskManagement.Application.Interfaces;
using TaskManagement.Domain.Entities;
using TaskManagement.Domain.Interfaces;

namespace TaskManagement.Application.Services;

public class CategoryService : ICategoryService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ICacheService _cacheService;
    private const string CategoriesCacheKey = "all_categories";
    private static readonly TimeSpan CacheDuration = TimeSpan.FromHours(1);

    public CategoryService(IUnitOfWork unitOfWork, IMapper mapper, ICacheService cacheService)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _cacheService = cacheService;
    }

    public async Task<IEnumerable<CategoryDto>> GetAllCategoriesAsync(CancellationToken cancellationToken = default)
    {
        var cachedCategories = _cacheService.Get<IEnumerable<CategoryDto>>(CategoriesCacheKey);
        if (cachedCategories != null)
        {
            return cachedCategories;
        }

        var categories = await _unitOfWork.Categories.GetAllAsync(cancellationToken);
        var categoryDtos = _mapper.Map<IEnumerable<CategoryDto>>(categories);

        _cacheService.Set(CategoriesCacheKey, categoryDtos, CacheDuration);

        return categoryDtos;
    }

    public async Task<CategoryDto?> GetCategoryByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(id, cancellationToken);
        return category == null ? null : _mapper.Map<CategoryDto>(category);
    }

    public async Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto createCategoryDto, CancellationToken cancellationToken = default)
    {
        var existingCategory = await _unitOfWork.Categories.GetByNameAsync(createCategoryDto.Name, cancellationToken);
        if (existingCategory != null)
        {
            throw new InvalidOperationException($"Category with name '{createCategoryDto.Name}' already exists");
        }

        var category = _mapper.Map<Category>(createCategoryDto);
        category.CreatedAt = DateTime.UtcNow;

        var createdCategory = await _unitOfWork.Categories.AddAsync(category, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _cacheService.Remove(CategoriesCacheKey);

        return _mapper.Map<CategoryDto>(createdCategory);
    }

    public async Task<CategoryDto> UpdateCategoryAsync(Guid id, CreateCategoryDto updateCategoryDto, CancellationToken cancellationToken = default)
    {
        var existingCategory = await _unitOfWork.Categories.GetByIdAsync(id, cancellationToken);
        if (existingCategory == null)
        {
            throw new InvalidOperationException($"Category with ID {id} not found");
        }

        var categoryWithSameName = await _unitOfWork.Categories.GetByNameAsync(updateCategoryDto.Name, cancellationToken);
        if (categoryWithSameName != null && categoryWithSameName.Id != id)
        {
            throw new InvalidOperationException($"Category with name '{updateCategoryDto.Name}' already exists");
        }

        existingCategory.Name = updateCategoryDto.Name;
        existingCategory.Description = updateCategoryDto.Description;
        existingCategory.UpdatedAt = DateTime.UtcNow;

        await _unitOfWork.Categories.UpdateAsync(existingCategory, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _cacheService.Remove(CategoriesCacheKey);

        return _mapper.Map<CategoryDto>(existingCategory);
    }

    public async Task DeleteCategoryAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(id, cancellationToken);
        if (category == null)
        {
            throw new InvalidOperationException($"Category with ID {id} not found");
        }

        await _unitOfWork.Categories.DeleteAsync(category, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _cacheService.Remove(CategoriesCacheKey);
    }
}
