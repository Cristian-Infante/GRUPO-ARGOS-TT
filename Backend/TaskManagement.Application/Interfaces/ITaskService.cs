using TaskManagement.Application.DTOs;

namespace TaskManagement.Application.Interfaces;

public interface ITaskService
{
    Task<IEnumerable<TaskItemDto>> GetAllTasksAsync(CancellationToken cancellationToken = default);
    Task<TaskItemDto?> GetTaskByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IEnumerable<TaskItemDto>> GetTasksByCategoryAsync(Guid categoryId, CancellationToken cancellationToken = default);
    Task<IEnumerable<TaskItemDto>> GetOverdueTasksAsync(CancellationToken cancellationToken = default);
    Task<TaskItemDto> CreateTaskAsync(CreateTaskDto createTaskDto, CancellationToken cancellationToken = default);
    Task<TaskItemDto> UpdateTaskAsync(UpdateTaskDto updateTaskDto, CancellationToken cancellationToken = default);
    Task DeleteTaskAsync(Guid id, CancellationToken cancellationToken = default);
}
